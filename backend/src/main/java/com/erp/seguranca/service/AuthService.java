package com.erp.seguranca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.repository.EmpresaRepository;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.UsuarioEmpresa;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.*;
import com.erp.seguranca.jwt.JwtService;
import com.erp.seguranca.repository.UsuarioEmpresaRepository;
import com.erp.seguranca.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

  private static final int LIMITE_TENTATIVAS_SENHA = 5;
  public static final int LIMITE_REENVIOS_CONFIRMACAO = 3;

  private final UsuarioRepository usuarioRepository;
  private final UsuarioEmpresaRepository usuarioEmpresaRepository;
  private final EmpresaRepository empresaRepository;
  private final UsuarioContaService usuarioContaService;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  @Value("${app.auth.exigir-email-confirmado:false}")
  private boolean exigirEmailConfirmado = false;

  @Transactional(noRollbackFor = {BadCredentialsException.class, BusinessException.class})
  public LoginResponse login(LoginRequest request) {
    Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
        .orElseThrow(() -> new BadCredentialsException("Credenciais de acesso inválidas"));

    if (SituacaoUsuarioEnum.BLOQUEADO.equals(usuario.getSituacao())) {
      throw new BusinessException(
          "Seu acesso foi bloqueado devido ao limite de tentativas de senha inválidas (ou bloqueio administrativo). Somente um administrador pode desbloquear o acesso."
      );
    }

    if (!SituacaoUsuarioEnum.ATIVO.equals(usuario.getSituacao())) {
      throw new BusinessException("Usuário inativo no sistema");
    }

    if (exigirEmailConfirmado && !Boolean.TRUE.equals(usuario.getEmailConfirmado())) {
      int reenviosAtuais = obterReenviosConfirmacao(usuario);
      if (reenviosAtuais >= LIMITE_REENVIOS_CONFIRMACAO) {
        throw new BusinessException(
            "Cadastro pendente de confirmação de e-mail. Limite máximo de "
                + LIMITE_REENVIOS_CONFIRMACAO
                + " reenvios atingido. Procure suporte com o administrador."
        );
      }
      throw new BusinessException("Cadastro pendente de confirmação de e-mail. Verifique sua caixa de entrada.");
    }

    if (!passwordEncoder.matches(request.getSenha(), usuario.getSenha())) {
      registrarTentativaSenhaInvalida(usuario);
    }

    if (usuario.getTentativasLoginFalhas() != null && usuario.getTentativasLoginFalhas() > 0) {
      usuario.setTentativasLoginFalhas(0);
      usuarioRepository.save(usuario);
    }

    List<UsuarioEmpresa> vinculos = usuarioEmpresaRepository.findByUsuarioId(usuario.getId());
    if (vinculos.isEmpty()) {
      throw new BusinessException("O usuário não possui vínculo com nenhuma empresa cadastrada");
    }

    // Seleciona a empresa padrão ou a primeira disponível
    UsuarioEmpresa vinculoAtivo = vinculos.stream()
        .filter(v -> v.getPadrao() != null && v.getPadrao() == 1)
        .findFirst()
        .orElse(vinculos.get(0));

    Empresa empresaAtiva = vinculoAtivo.getEmpresa();

    List<String> perfisNomes = usuario.getPerfis().stream()
        .filter(p -> p.getSituacao() == null || SituacaoRegistroEnum.ATIVO.equals(p.getSituacao()))
        .map(Perfil::getNome)
        .collect(Collectors.toList());

    String token = jwtService.gerarToken(
        usuario.getId(),
        usuario.getEmail(),
        usuario.getNome(),
        empresaAtiva.getId(),
        perfisNomes
    );

    List<EmpresaResumoDto> empresasDto = vinculos.stream()
        .map(v -> EmpresaResumoDto.fromEntity(v.getEmpresa()))
        .collect(Collectors.toList());

    return LoginResponse.builder()
        .token(token)
        .tipo("Bearer")
        .usuario(UsuarioResumoDto.fromEntity(usuario))
        .empresaAtiva(EmpresaResumoDto.fromEntity(empresaAtiva))
        .empresas(empresasDto)
        .build();
  }

  @Transactional
  public ConfirmacaoCadastroResponse confirmarCadastro(String token) {
    String tokenLimpo = validarTokenObrigatorio(token, "O token de confirmação é obrigatório.");

    Usuario usuario = usuarioRepository.findByTokenConfirmacao(tokenLimpo)
        .orElseThrow(() -> new BusinessException("Link de confirmação inválido ou já utilizado."));

    validarExpiracaoToken(
        usuario.getTokenConfirmacaoExpiraEm(),
        "O link de confirmação expirou. Solicite ao administrador o reenvio do e-mail."
    );

    if (SituacaoUsuarioEnum.BLOQUEADO.equals(usuario.getSituacao())) {
      throw new BusinessException("Usuário bloqueado. Solicite ao administrador o desbloqueio do acesso.");
    }

    LocalDateTime agora = LocalDateTime.now();
    usuario.setEmailConfirmado(true);
    usuario.setConfirmadoEm(agora);
    usuario.setTokenConfirmacao(null);
    usuario.setTokenConfirmacaoExpiraEm(null);
    usuario.setReenviosConfirmacao(0);
    usuario.setSituacao(SituacaoUsuarioEnum.ATIVO);
    usuarioRepository.save(usuario);

    return construirRespostaConfirmacao(usuario, agora);
  }

  @Transactional
  public ReenvioConfirmacaoResponse reenviarConfirmacaoCadastroPorEmail(String email) {
    String emailNormalizado = UsuarioContaService.normalizarEmail(email);
    Usuario usuario = usuarioRepository.findByEmailIgnoreCase(emailNormalizado)
        .orElseThrow(() -> new BusinessException("Usuário não encontrado para o e-mail informado."));

    if (SituacaoUsuarioEnum.BLOQUEADO.equals(usuario.getSituacao())) {
      throw new BusinessException(
          "Seu acesso foi bloqueado. Somente um administrador pode desbloquear o acesso."
      );
    }

    if (!SituacaoUsuarioEnum.ATIVO.equals(usuario.getSituacao())) {
      throw new BusinessException("Usuário inativo no sistema.");
    }

    if (Boolean.TRUE.equals(usuario.getEmailConfirmado())) {
      throw new BusinessException("Este cadastro já teve o e-mail confirmado.");
    }

    int reenviosAtuais = obterReenviosConfirmacao(usuario);
    if (reenviosAtuais >= LIMITE_REENVIOS_CONFIRMACAO) {
      throw new BusinessException(
          "Limite máximo de " + LIMITE_REENVIOS_CONFIRMACAO
              + " reenvios atingido. Procure suporte com o administrador."
      );
    }

    int novosReenvios = reenviosAtuais + 1;
    usuario.setReenviosConfirmacao(novosReenvios);
    usuarioContaService.prepararEReenviarConfirmacao(usuario, false);

    return ReenvioConfirmacaoResponse.builder()
        .reenviosRealizados(novosReenvios)
        .limiteReenvios(LIMITE_REENVIOS_CONFIRMACAO)
        .reenviosRestantes(Math.max(0, LIMITE_REENVIOS_CONFIRMACAO - novosReenvios))
        .build();
  }

  @Transactional
  public ConfirmacaoCadastroResponse confirmarAlteracaoSenha(String token) {
    String tokenLimpo = validarTokenObrigatorio(token, "O token de confirmação de alteração de senha é obrigatório.");

    Usuario usuario = usuarioRepository.findByTokenAlteracaoSenha(tokenLimpo)
        .orElseThrow(() -> new BusinessException("Link de confirmação inválido ou já utilizado."));

    validarExpiracaoToken(
        usuario.getTokenAlteracaoSenhaExpiraEm(),
        "O link de confirmação expirou. Solicite uma nova alteração de senha ao administrador."
    );

    if (usuario.getSenhaPendente() == null || usuario.getSenhaPendente().isBlank()) {
      throw new BusinessException("Não há nenhuma alteração de senha pendente para este usuário.");
    }

    LocalDateTime agora = LocalDateTime.now();
    usuario.setSenha(usuario.getSenhaPendente());
    usuario.setSenhaPendente(null);
    usuario.setTokenAlteracaoSenha(null);
    usuario.setTokenAlteracaoSenhaExpiraEm(null);
    usuarioRepository.save(usuario);

    return construirRespostaConfirmacao(usuario, agora);
  }

  @Transactional
  public ConfirmacaoCadastroResponse confirmarAlteracaoEmail(String token) {
    String tokenLimpo = validarTokenObrigatorio(token, "O token de confirmação de alteração de e-mail é obrigatório.");

    Usuario usuario = usuarioRepository.findByTokenAlteracaoEmail(tokenLimpo)
        .orElseThrow(() -> new BusinessException("Link de confirmação inválido ou já utilizado."));

    validarExpiracaoToken(
        usuario.getTokenAlteracaoEmailExpiraEm(),
        "O link de confirmação expirou. Solicite uma nova alteração de e-mail ao administrador."
    );

    String novoEmail = usuario.getEmailPendente();
    if (novoEmail == null || novoEmail.isBlank()) {
      throw new BusinessException("Não há nenhuma alteração de e-mail pendente para este usuário.");
    }

    if (usuarioRepository.existsByEmailIgnoreCaseAndIdNot(novoEmail, usuario.getId())) {
      throw new BusinessException("O e-mail informado já está em uso por outro usuário.");
    }

    LocalDateTime agora = LocalDateTime.now();
    usuario.setEmail(novoEmail);
    usuario.setEmailConfirmado(true);
    usuario.setConfirmadoEm(agora);
    usuario.setEmailPendente(null);
    usuario.setTokenAlteracaoEmail(null);
    usuario.setTokenAlteracaoEmailExpiraEm(null);
    usuarioRepository.save(usuario);

    return construirRespostaConfirmacao(usuario, agora);
  }

  @Transactional(readOnly = true)
  public LoginResponse trocarEmpresaAtiva(Long novoEmpresaId) {
    Usuario usuario = getUsuarioLogado();

    UsuarioEmpresa vinculo = usuarioEmpresaRepository.findByUsuarioIdAndEmpresaId(usuario.getId(), novoEmpresaId)
        .orElseThrow(() -> new BusinessException("Você não possui permissão para acessar esta empresa"));

    Empresa novaEmpresaAtiva = vinculo.getEmpresa();
    if (!SituacaoEmpresaEnum.ATIVO.equals(novaEmpresaAtiva.getSituacao())) {
      throw new BusinessException("A empresa selecionada encontra-se inativa no sistema");
    }

    List<String> perfisNomes = usuario.getPerfis().stream()
        .filter(p -> p.getSituacao() == null || SituacaoRegistroEnum.ATIVO.equals(p.getSituacao()))
        .map(Perfil::getNome)
        .collect(Collectors.toList());

    String novoToken = jwtService.gerarToken(
        usuario.getId(),
        usuario.getEmail(),
        usuario.getNome(),
        novaEmpresaAtiva.getId(),
        perfisNomes
    );

    List<EmpresaResumoDto> empresasDto = usuarioEmpresaRepository.findByUsuarioId(usuario.getId()).stream()
        .map(v -> EmpresaResumoDto.fromEntity(v.getEmpresa()))
        .collect(Collectors.toList());

    return LoginResponse.builder()
        .token(novoToken)
        .tipo("Bearer")
        .usuario(UsuarioResumoDto.fromEntity(usuario))
        .empresaAtiva(EmpresaResumoDto.fromEntity(novaEmpresaAtiva))
        .empresas(empresasDto)
        .build();
  }

  @Transactional(readOnly = true)
  public LoginResponse obterUsuarioAutenticado() {
    Usuario usuario = getUsuarioLogado();
    Long empresaIdAtiva = TenantContext.getTenantId();

    List<UsuarioEmpresa> vinculos = usuarioEmpresaRepository.findByUsuarioId(usuario.getId());

    Empresa empresaAtiva = null;
    if (empresaIdAtiva != null) {
      empresaAtiva = vinculos.stream()
          .map(UsuarioEmpresa::getEmpresa)
          .filter(e -> e.getId().equals(empresaIdAtiva))
          .findFirst()
          .orElse(null);
    }

    if (empresaAtiva == null && !vinculos.isEmpty()) {
      empresaAtiva = vinculos.get(0).getEmpresa();
    }

    List<EmpresaResumoDto> empresasDto = vinculos.stream()
        .map(v -> EmpresaResumoDto.fromEntity(v.getEmpresa()))
        .collect(Collectors.toList());

    return LoginResponse.builder()
        .usuario(UsuarioResumoDto.fromEntity(usuario))
        .empresaAtiva(EmpresaResumoDto.fromEntity(empresaAtiva))
        .empresas(empresasDto)
        .build();
  }

  @Transactional(readOnly = true)
  public List<EmpresaResumoDto> listarEmpresasDoUsuarioLogado() {
    Usuario usuario = getUsuarioLogado();
    List<UsuarioEmpresa> vinculos = usuarioEmpresaRepository.findByUsuarioId(usuario.getId());
    return vinculos.stream()
        .filter(v -> v.getEmpresa() != null && SituacaoEmpresaEnum.ATIVO.equals(v.getEmpresa().getSituacao()))
        .map(v -> EmpresaResumoDto.fromEntity(v.getEmpresa()))
        .collect(Collectors.toList());
  }

  private void registrarTentativaSenhaInvalida(Usuario usuario) {
    int tentativasAtual = usuario.getTentativasLoginFalhas() != null
        ? usuario.getTentativasLoginFalhas()
        : 0;
    int novasTentativas = tentativasAtual + 1;
    usuario.setTentativasLoginFalhas(novasTentativas);

    if (novasTentativas >= LIMITE_TENTATIVAS_SENHA) {
      usuario.setSituacao(SituacaoUsuarioEnum.BLOQUEADO);
      usuario.setBloqueadoEm(LocalDateTime.now());
      usuarioRepository.save(usuario);
      throw new BusinessException(
          "Limite máximo de " + LIMITE_TENTATIVAS_SENHA
              + " tentativas inválidas de senha atingido. Seu acesso foi bloqueado e somente um administrador poderá desbloqueá-lo."
      );
    }

    usuarioRepository.save(usuario);
    int restantes = LIMITE_TENTATIVAS_SENHA - novasTentativas;
    throw new BadCredentialsException(
        "Credenciais de acesso inválidas. Restam " + restantes
            + " tentativa(s) antes do bloqueio do acesso."
    );
  }

  private String validarTokenObrigatorio(String token, String mensagemErro) {
    if (token == null || token.trim().isEmpty()) {
      throw new BusinessException(mensagemErro);
    }
    return token.trim();
  }

  private void validarExpiracaoToken(LocalDateTime expiraEm, String mensagemErro) {
    if (expiraEm != null && expiraEm.isBefore(LocalDateTime.now())) {
      throw new BusinessException(mensagemErro);
    }
  }

  private ConfirmacaoCadastroResponse construirRespostaConfirmacao(Usuario usuario, LocalDateTime confirmadoEm) {
    return ConfirmacaoCadastroResponse.builder()
        .nome(usuario.getNome())
        .email(usuario.getEmail())
        .confirmadoEm(confirmadoEm)
        .build();
  }

  private int obterReenviosConfirmacao(Usuario usuario) {
    if (usuario.getReenviosConfirmacao() != null) {
      return usuario.getReenviosConfirmacao();
    }
    return 0;
  }

  private Usuario getUsuarioLogado() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || !authentication.isAuthenticated()) {
      throw new BadCredentialsException("Usuário não autenticado");
    }

    String email = authentication.getName();
    return usuarioRepository.findByEmail(email)
        .orElseThrow(() -> new BadCredentialsException("Usuário da sessão não encontrado"));
  }
}
