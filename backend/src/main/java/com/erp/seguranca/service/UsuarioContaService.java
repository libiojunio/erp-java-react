package com.erp.seguranca.service;

import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.service.EmailService;
import com.erp.empresa.domain.Empresa;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.UsuarioEmpresa;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.AlterarEmailUsuarioRequest;
import com.erp.seguranca.dto.AlterarSenhaUsuarioRequest;
import com.erp.seguranca.dto.UsuarioResponse;
import com.erp.seguranca.repository.UsuarioRepository;
import com.erp.seguranca.validation.SenhaForteValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UsuarioContaService {

  public static final int HORAS_EXPIRACAO_CONFIRMACAO = 24;

  private final UsuarioRepository usuarioRepository;
  private final PasswordEncoder passwordEncoder;
  private final EmailService emailService;

  @Value("${app.frontend-url:http://localhost:5173}")
  private String frontendUrl;

  @Transactional
  public UsuarioResponse alterarSenha(Long id, AlterarSenhaUsuarioRequest request) {
    SenhaForteValidator.validar(request.getNovaSenha());

    if (request.getConfirmarNovaSenha() != null && !request.getNovaSenha().equals(request.getConfirmarNovaSenha())) {
      throw new BusinessException("A confirmação da nova senha não confere.");
    }

    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    String token = gerarToken();
    usuario.setSenhaPendente(passwordEncoder.encode(request.getNovaSenha()));
    usuario.setTokenAlteracaoSenha(token);
    usuario.setTokenAlteracaoSenhaExpiraEm(calcularExpiracaoConfirmacao());

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoSenha(salvo, token);
    log.info("Solicitação de alteração de senha registrada para usuário ID={}; e-mail de confirmação enviado para {}", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse reenviarConfirmacaoAlteracaoSenha(Long id) {
    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    if (usuario.getSenhaPendente() == null || usuario.getSenhaPendente().isBlank()) {
      throw new BusinessException("Não há solicitação de alteração de senha pendente para este usuário.");
    }

    String novoToken = gerarToken();
    usuario.setTokenAlteracaoSenha(novoToken);
    usuario.setTokenAlteracaoSenhaExpiraEm(calcularExpiracaoConfirmacao());

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoSenha(salvo, novoToken);
    log.info("Reenvio de confirmação de alteração de senha enviado para usuário ID={} ({})", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse cancelarAlteracaoSenha(Long id) {
    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    if (usuario.getSenhaPendente() == null && usuario.getTokenAlteracaoSenha() == null) {
      throw new BusinessException("Não há solicitação de alteração de senha pendente para cancelar.");
    }

    usuario.setSenhaPendente(null);
    usuario.setTokenAlteracaoSenha(null);
    usuario.setTokenAlteracaoSenhaExpiraEm(null);

    Usuario salvo = usuarioRepository.save(usuario);
    log.info("Solicitação de alteração de senha cancelada para usuário ID={} ({})", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse alterarEmail(Long id, AlterarEmailUsuarioRequest request) {
    String novoEmail = normalizarEmail(request.getNovoEmail());
    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    if (novoEmail.equalsIgnoreCase(usuario.getEmail())) {
      throw new BusinessException("O novo e-mail informado deve ser diferente do e-mail atual.");
    }

    if (usuarioRepository.existsByEmailIgnoreCaseAndIdNot(novoEmail, id)) {
      throw new BusinessException("Já existe outro usuário cadastrado com o e-mail: " + novoEmail);
    }

    String token = gerarToken();
    usuario.setEmailPendente(novoEmail);
    usuario.setTokenAlteracaoEmail(token);
    usuario.setTokenAlteracaoEmailExpiraEm(calcularExpiracaoConfirmacao());

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoEmail(salvo, novoEmail, token);
    log.info("Solicitação de alteração de e-mail para {} registrada para usuário ID={}; confirmação enviada para e-mail atual {}",
        novoEmail, id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse reenviarConfirmacaoAlteracaoEmail(Long id) {
    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    if (usuario.getEmailPendente() == null || usuario.getEmailPendente().isBlank()) {
      throw new BusinessException("Não há solicitação de alteração de e-mail pendente para este usuário.");
    }

    String novoToken = gerarToken();
    usuario.setTokenAlteracaoEmail(novoToken);
    usuario.setTokenAlteracaoEmailExpiraEm(calcularExpiracaoConfirmacao());

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoEmail(salvo, salvo.getEmailPendente(), novoToken);
    log.info("Reenvio de confirmação de alteração de e-mail enviado para usuário ID={} ({})", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse cancelarAlteracaoEmail(Long id) {
    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    if (usuario.getEmailPendente() == null && usuario.getTokenAlteracaoEmail() == null) {
      throw new BusinessException("Não há solicitação de alteração de e-mail pendente para cancelar.");
    }

    usuario.setEmailPendente(null);
    usuario.setTokenAlteracaoEmail(null);
    usuario.setTokenAlteracaoEmailExpiraEm(null);

    Usuario salvo = usuarioRepository.save(usuario);
    log.info("Solicitação de alteração de e-mail cancelada para usuário ID={} ({})", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse desbloquearAcesso(Long id) {
    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    if (!SituacaoUsuarioEnum.BLOQUEADO.equals(usuario.getSituacao())) {
      throw new BusinessException("Este usuário não está com o acesso bloqueado.");
    }

    usuario.setSituacao(SituacaoUsuarioEnum.ATIVO);
    usuario.setTentativasLoginFalhas(0);
    usuario.setBloqueadoEm(null);

    Usuario salvo = usuarioRepository.save(usuario);
    log.info("Acesso do usuário ID={} ({}) desbloqueado pelo administrador", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse reenviarConfirmacao(Long id) {
    Usuario usuario = buscarUsuarioDetalhesPorId(id);

    if (Boolean.TRUE.equals(usuario.getEmailConfirmado())) {
      throw new BusinessException("Este usuário já realizou a confirmação de e-mail.");
    }

    Usuario salvo = prepararEReenviarConfirmacao(usuario, true);
    log.info("Reenvio de confirmação de cadastro solicitado pelo administrador para usuário ID={}", id);
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public Usuario prepararEReenviarConfirmacao(Usuario usuario, boolean resetarReenvios) {
    String novoToken = gerarToken();
    usuario.setTokenConfirmacao(novoToken);
    usuario.setTokenConfirmacaoExpiraEm(calcularExpiracaoConfirmacao());
    if (resetarReenvios) {
      usuario.setReenviosConfirmacao(0);
    }
    Usuario salvo = usuarioRepository.save(usuario);

    Empresa empresaPadrao = salvo.getUsuarioEmpresas().stream()
        .filter(v -> Integer.valueOf(1).equals(v.getPadrao()))
        .map(UsuarioEmpresa::getEmpresa)
        .findFirst()
        .orElseGet(() -> salvo.getUsuarioEmpresas().stream()
            .map(UsuarioEmpresa::getEmpresa)
            .findFirst()
            .orElse(null));

    dispararEmailConfirmacao(salvo, empresaPadrao, novoToken);
    return salvo;
  }

  public void dispararEmailConfirmacao(Usuario usuario, Empresa empresaPadrao, String token) {
    String emailDestino = usuario.getEmail();
    String nomeUsuario = usuario.getNome();
    String perfisDescricao = usuario.getPerfis().stream()
        .map(UsuarioContaService::formatarRotuloPerfil)
        .sorted()
        .collect(Collectors.joining(", "));
    String empresaNome = formatarRotuloEmpresa(empresaPadrao);
    String linkConfirmacao = obterBaseFrontendUrl() + "/confirmar-cadastro?token=" + token;

    emailService.enviarEmailConfirmacaoCadastro(
        emailDestino,
        nomeUsuario,
        perfisDescricao,
        empresaNome,
        linkConfirmacao
    );
  }

  public static String gerarToken() {
    return UUID.randomUUID().toString();
  }

  public static LocalDateTime calcularExpiracaoConfirmacao() {
    return LocalDateTime.now().plusHours(HORAS_EXPIRACAO_CONFIRMACAO);
  }

  public static String normalizarEmail(String email) {
    if (email == null || email.trim().isEmpty()) {
      throw new BusinessException("O e-mail do usuário é obrigatório.");
    }
    return email.trim().toLowerCase(Locale.ROOT);
  }

  public static String formatarRotuloPerfil(Perfil perfil) {
    if (perfil == null) {
      return "";
    }
    if (perfil.getDescricao() != null && !perfil.getDescricao().isBlank()) {
      return perfil.getDescricao();
    }
    return perfil.getNome();
  }

  public static String formatarRotuloEmpresa(Empresa empresa) {
    if (empresa == null) {
      return "-";
    }
    if (empresa.getNomeFantasia() != null && !empresa.getNomeFantasia().isBlank()) {
      return empresa.getNomeFantasia();
    }
    return empresa.getRazaoSocial();
  }

  private Usuario buscarUsuarioDetalhesPorId(Long id) {
    return usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));
  }

  private void dispararEmailConfirmacaoAlteracaoSenha(Usuario usuario, String token) {
    String emailDestino = usuario.getEmail();
    String nomeUsuario = usuario.getNome();
    String linkConfirmacao = obterBaseFrontendUrl() + "/confirmar-alteracao-senha?token=" + token;

    emailService.enviarEmailConfirmacaoAlteracaoSenha(
        emailDestino,
        nomeUsuario,
        linkConfirmacao
    );
  }

  private void dispararEmailConfirmacaoAlteracaoEmail(Usuario usuario, String novoEmail, String token) {
    String emailAntigoDestino = usuario.getEmail();
    String nomeUsuario = usuario.getNome();
    String linkConfirmacao = obterBaseFrontendUrl() + "/confirmar-alteracao-email?token=" + token;

    emailService.enviarEmailConfirmacaoAlteracaoEmail(
        emailAntigoDestino,
        nomeUsuario,
        novoEmail,
        linkConfirmacao
    );
  }

  private String obterBaseFrontendUrl() {
    if (frontendUrl != null && !frontendUrl.isBlank()) {
      return frontendUrl.replaceAll("/+$", "");
    }
    return "http://localhost:5173";
  }
}
