package com.erp.seguranca.service;

import com.erp.comum.context.ContextoErp;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.service.EmailService;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.repository.EmpresaRepository;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.UsuarioEmpresa;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.AlterarEmailUsuarioRequest;
import com.erp.seguranca.dto.AlterarSenhaUsuarioRequest;
import com.erp.seguranca.dto.UsuarioDadosIniciaisResponse;
import com.erp.seguranca.dto.UsuarioFiltroForm;
import com.erp.seguranca.dto.UsuarioRequest;
import com.erp.seguranca.dto.UsuarioResponse;
import com.erp.seguranca.mapper.UsuarioMapeador;
import com.erp.seguranca.repository.PerfilRepository;
import com.erp.seguranca.repository.UsuarioRepository;
import com.erp.seguranca.repository.UsuarioSpecification;
import com.erp.seguranca.validation.SenhaForteValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UsuarioService {

  private static final int HORAS_EXPIRACAO_CONFIRMACAO = 24;

  private final UsuarioRepository usuarioRepository;
  private final PerfilRepository perfilRepository;
  private final EmpresaRepository empresaRepository;
  private final PasswordEncoder passwordEncoder;
  private final EmailService emailService;

  @Value("${app.frontend-url:http://localhost:5173}")
  private String frontendUrl;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(UsuarioFiltroForm filtroForm, Pageable pageable) {
    Pageable pageableEfetivo = pageable;
    if (filtroForm != null) {
      pageableEfetivo = filtroForm.toPageable(pageable);
    }

    UsuarioMapeador mapeador = new UsuarioMapeador(
        UsuarioMapeador.ID,
        UsuarioMapeador.NOME,
        UsuarioMapeador.EMAIL,
        UsuarioMapeador.PERFIS,
        UsuarioMapeador.EMAIL_CONFIRMADO,
        UsuarioMapeador.SITUACAO
    );

    return usuarioRepository.findAll(UsuarioSpecification.comFiltros(filtroForm), pageableEfetivo)
        .map(mapeador::mapear);
  }

  @Transactional(readOnly = true)
  public UsuarioDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoUsuarioEnum.values())
        .map(s -> new OpcaoSelectDto(s.getCodigo(), s.getDescricao()))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> perfis = perfilRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO).stream()
        .map(p -> new OpcaoSelectDto(
            p.getId().toString(),
            formatarRotuloPerfil(p)
        ))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> empresas = empresaRepository.findBySituacao(SituacaoEmpresaEnum.ATIVO).stream()
        .sorted(Comparator.comparing(Empresa::getRazaoSocial))
        .map(e -> new OpcaoSelectDto(
            e.getId().toString(),
            formatarRotuloEmpresa(e)
        ))
        .collect(Collectors.toList());

    return UsuarioDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .perfis(perfis)
        .empresas(empresas)
        .build();
  }

  @Transactional(readOnly = true)
  public UsuarioResponse buscarPorId(Long id) {
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));
    return UsuarioResponse.fromEntity(usuario);
  }

  @Transactional
  public UsuarioResponse criar(UsuarioRequest request) {
    String nomeLimpo = normalizarNome(request.getNome());
    String emailLimpo = normalizarEmail(request.getEmail());

    if (request.getSenha() == null || request.getSenha().isBlank()) {
      throw new BusinessException("A senha é obrigatória para cadastrar um novo usuário.");
    }
    SenhaForteValidator.validar(request.getSenha());

    if (usuarioRepository.existsByEmailIgnoreCase(emailLimpo)) {
      throw new BusinessException("Já existe um usuário cadastrado com o e-mail: " + emailLimpo);
    }

    Set<Perfil> perfis = carregarPerfis(request.getPerfisIds());
    Map<Long, Empresa> empresasMap = carregarEmpresas(request.getEmpresasIds());
    Long empresaPadraoId = resolverEmpresaPadrao(request.getEmpresaPadraoId(), request.getEmpresasIds());

    boolean enviarEmail = request.getEnviarEmailConfirmacao() == null || Boolean.TRUE.equals(request.getEnviarEmailConfirmacao());
    String token = null;
    LocalDateTime expiraEm = null;
    boolean emailConfirmado = !enviarEmail;
    LocalDateTime confirmadoEm = null;

    if (enviarEmail) {
      token = UUID.randomUUID().toString();
      expiraEm = LocalDateTime.now().plusHours(HORAS_EXPIRACAO_CONFIRMACAO);
    } else {
      confirmadoEm = LocalDateTime.now();
    }

    Usuario usuario = Usuario.builder()
        .nome(nomeLimpo)
        .email(emailLimpo)
        .senha(passwordEncoder.encode(request.getSenha()))
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .emailConfirmado(emailConfirmado)
        .tokenConfirmacao(token)
        .tokenConfirmacaoExpiraEm(expiraEm)
        .confirmadoEm(confirmadoEm)
        .perfis(perfis)
        .build();

    sincronizarEmpresas(usuario, request.getEmpresasIds(), empresasMap, empresaPadraoId);

    Usuario salvo = usuarioRepository.save(usuario);
    log.info("Usuário cadastrado com sucesso: ID={}, Email={}, EmailConfirmado={}", salvo.getId(), salvo.getEmail(), salvo.getEmailConfirmado());

    if (enviarEmail && token != null) {
      dispararEmailConfirmacao(salvo, empresasMap.get(empresaPadraoId), token);
    }

    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse atualizar(Long id, UsuarioRequest request) {
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(usuario.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String nomeLimpo = normalizarNome(request.getNome());
    String emailLimpo = normalizarEmail(request.getEmail());

    if (!emailLimpo.equalsIgnoreCase(usuario.getEmail())) {
      throw new BusinessException("Para alterar o e-mail do usuário, utilize o comando específico 'Alterar E-mail'.");
    }

    Set<Perfil> novosPerfis = carregarPerfis(request.getPerfisIds());
    if (ehProprioUsuarioLogado(usuario)) {
      boolean possuiAdmin = novosPerfis.stream()
          .anyMatch(p -> PerfilService.ROLE_ADMIN.equalsIgnoreCase(p.getNome()));
      if (!possuiAdmin) {
        throw new BusinessException("Não é permitido remover o perfil administrativo (ROLE_ADMIN) do próprio usuário autenticado.");
      }
    }

    Map<Long, Empresa> empresasMap = carregarEmpresas(request.getEmpresasIds());
    Long empresaPadraoId = resolverEmpresaPadrao(request.getEmpresaPadraoId(), request.getEmpresasIds());

    usuario.setNome(nomeLimpo);
    usuario.getPerfis().clear();
    usuario.getPerfis().addAll(novosPerfis);

    sincronizarEmpresas(usuario, request.getEmpresasIds(), empresasMap, empresaPadraoId);

    Usuario atualizado = usuarioRepository.save(usuario);
    log.info("Usuário atualizado com sucesso: ID={}, Email={}", atualizado.getId(), atualizado.getEmail());

    return UsuarioResponse.fromEntity(atualizado);
  }

  @Transactional
  public UsuarioResponse alterarSenha(Long id, AlterarSenhaUsuarioRequest request) {
    SenhaForteValidator.validar(request.getNovaSenha());

    if (request.getConfirmarNovaSenha() != null && !request.getNovaSenha().equals(request.getConfirmarNovaSenha())) {
      throw new BusinessException("A confirmação da nova senha não confere.");
    }

    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    String token = UUID.randomUUID().toString();
    usuario.setSenhaPendente(passwordEncoder.encode(request.getNovaSenha()));
    usuario.setTokenAlteracaoSenha(token);
    usuario.setTokenAlteracaoSenhaExpiraEm(LocalDateTime.now().plusHours(HORAS_EXPIRACAO_CONFIRMACAO));

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoSenha(salvo, token);
    log.info("Solicitação de alteração de senha registrada para usuário ID={}; e-mail de confirmação enviado para {}", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse reenviarConfirmacaoAlteracaoSenha(Long id) {
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    if (usuario.getSenhaPendente() == null || usuario.getSenhaPendente().isBlank()) {
      throw new BusinessException("Não há solicitação de alteração de senha pendente para este usuário.");
    }

    String novoToken = UUID.randomUUID().toString();
    usuario.setTokenAlteracaoSenha(novoToken);
    usuario.setTokenAlteracaoSenhaExpiraEm(LocalDateTime.now().plusHours(HORAS_EXPIRACAO_CONFIRMACAO));

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoSenha(salvo, novoToken);
    log.info("Reenvio de confirmação de alteração de senha enviado para usuário ID={} ({})", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse cancelarAlteracaoSenha(Long id) {
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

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

    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    if (novoEmail.equalsIgnoreCase(usuario.getEmail())) {
      throw new BusinessException("O novo e-mail informado deve ser diferente do e-mail atual.");
    }

    if (usuarioRepository.existsByEmailIgnoreCaseAndIdNot(novoEmail, id)) {
      throw new BusinessException("Já existe outro usuário cadastrado com o e-mail: " + novoEmail);
    }

    String token = UUID.randomUUID().toString();
    usuario.setEmailPendente(novoEmail);
    usuario.setTokenAlteracaoEmail(token);
    usuario.setTokenAlteracaoEmailExpiraEm(LocalDateTime.now().plusHours(HORAS_EXPIRACAO_CONFIRMACAO));

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoEmail(salvo, novoEmail, token);
    log.info("Solicitação de alteração de e-mail para {} registrada para usuário ID={}; confirmação enviada para e-mail atual {}",
        novoEmail, id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse reenviarConfirmacaoAlteracaoEmail(Long id) {
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    if (usuario.getEmailPendente() == null || usuario.getEmailPendente().isBlank()) {
      throw new BusinessException("Não há solicitação de alteração de e-mail pendente para este usuário.");
    }

    String novoToken = UUID.randomUUID().toString();
    usuario.setTokenAlteracaoEmail(novoToken);
    usuario.setTokenAlteracaoEmailExpiraEm(LocalDateTime.now().plusHours(HORAS_EXPIRACAO_CONFIRMACAO));

    Usuario salvo = usuarioRepository.save(usuario);
    dispararEmailConfirmacaoAlteracaoEmail(salvo, salvo.getEmailPendente(), novoToken);
    log.info("Reenvio de confirmação de alteração de e-mail enviado para usuário ID={} ({})", id, salvo.getEmail());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse cancelarAlteracaoEmail(Long id) {
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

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
  public UsuarioResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoUsuarioEnum situacaoEnum = SituacaoUsuarioEnum.fromValor(novaSituacao);
    if (situacaoEnum == null) {
      throw new BusinessException("A situação deve ser ATIVO (1), INATIVO (2) ou BLOQUEADO (3)");
    }

    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    if (ehProprioUsuarioLogado(usuario) && !SituacaoUsuarioEnum.ATIVO.equals(situacaoEnum)) {
      throw new BusinessException("Não é permitido inativar ou bloquear o próprio usuário autenticado.");
    }

    if (!SituacaoUsuarioEnum.ATIVO.equals(situacaoEnum)) {
      if (possuiSolicitacaoEmAndamento(usuario)) {
        throw new BusinessException("Não é possível inativar ou bloquear este usuário pois existe solicitação de alteração de senha ou e-mail pendente de confirmação.");
      }
      if (SituacaoUsuarioEnum.ATIVO.equals(usuario.getSituacao())
          && possuiPerfilAdmin(usuario)
          && usuarioRepository.countByPerfilAdminAndSituacao(SituacaoUsuarioEnum.ATIVO) <= 1) {
        throw new BusinessException("Não é possível inativar ou bloquear o único administrador ativo do sistema.");
      }
    }

    if (SituacaoUsuarioEnum.BLOQUEADO.equals(usuario.getSituacao()) && SituacaoUsuarioEnum.ATIVO.equals(situacaoEnum)) {
      throw new BusinessException("Para desbloquear um usuário com acesso bloqueado, utilize a ação específica 'Desbloquear Acesso'.");
    }

    usuario.setSituacao(situacaoEnum);
    if (SituacaoUsuarioEnum.BLOQUEADO.equals(situacaoEnum)) {
      usuario.setBloqueadoEm(LocalDateTime.now());
    } else if (SituacaoUsuarioEnum.ATIVO.equals(situacaoEnum)) {
      usuario.setTentativasLoginFalhas(0);
      usuario.setBloqueadoEm(null);
    }

    Usuario salvo = usuarioRepository.save(usuario);
    log.info("Situação do usuário ID={} alterada para: {}", id, salvo.getSituacao());
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public UsuarioResponse desbloquearAcesso(Long id) {
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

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
    Usuario usuario = usuarioRepository.findDetalhesById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    if (Boolean.TRUE.equals(usuario.getEmailConfirmado())) {
      throw new BusinessException("Este usuário já realizou a confirmação de e-mail.");
    }

    String novoToken = UUID.randomUUID().toString();
    usuario.setTokenConfirmacao(novoToken);
    usuario.setTokenConfirmacaoExpiraEm(LocalDateTime.now().plusHours(HORAS_EXPIRACAO_CONFIRMACAO));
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
    log.info("Reenvio de confirmação de cadastro solicitado para usuário ID={}", id);
    return UsuarioResponse.fromEntity(salvo);
  }

  @Transactional
  public void deletar(Long id) {
    Usuario usuario = usuarioRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

    if (ehProprioUsuarioLogado(usuario)) {
      throw new BusinessException("Não é permitido excluir o próprio usuário autenticado.");
    }

    if (possuiSolicitacaoEmAndamento(usuario)) {
      throw new BusinessException("Não é possível excluir este usuário pois existe solicitação de alteração de senha ou e-mail pendente de confirmação.");
    }

    if (SituacaoUsuarioEnum.ATIVO.equals(usuario.getSituacao())
        && possuiPerfilAdmin(usuario)
        && usuarioRepository.countByPerfilAdminAndSituacao(SituacaoUsuarioEnum.ATIVO) <= 1) {
      throw new BusinessException("Não é possível excluir o único administrador ativo do sistema.");
    }

    usuarioRepository.delete(usuario);
    log.info("Usuário ID={} excluído com sucesso", id);
  }

  private Set<Perfil> carregarPerfis(List<Long> perfisIds) {
    if (perfisIds == null || perfisIds.isEmpty()) {
      throw new BusinessException("Selecione ao menos um perfil de acesso.");
    }
    Set<Long> idsUnicos = new LinkedHashSet<>(perfisIds);
    List<Perfil> encontrados = perfilRepository.findAllById(idsUnicos);
    if (encontrados.size() != idsUnicos.size()) {
      throw new BusinessException("Um ou mais perfis selecionados não foram encontrados.");
    }
    return new LinkedHashSet<>(encontrados);
  }

  private Map<Long, Empresa> carregarEmpresas(List<Long> empresasIds) {
    if (empresasIds == null || empresasIds.isEmpty()) {
      throw new BusinessException("Selecione ao menos uma empresa para o usuário.");
    }
    Set<Long> idsUnicos = new LinkedHashSet<>(empresasIds);
    List<Empresa> encontradas = empresaRepository.findAllById(idsUnicos);
    if (encontradas.size() != idsUnicos.size()) {
      throw new BusinessException("Uma ou mais empresas selecionadas não foram encontradas.");
    }
    return encontradas.stream()
        .collect(Collectors.toMap(Empresa::getId, e -> e));
  }

  private Long resolverEmpresaPadrao(Long empresaPadraoId, List<Long> empresasIds) {
    if (empresaPadraoId != null && empresasIds.contains(empresaPadraoId)) {
      return empresaPadraoId;
    }
    return empresasIds.get(0);
  }

  private void sincronizarEmpresas(
      Usuario usuario,
      List<Long> empresasIds,
      Map<Long, Empresa> empresasMap,
      Long empresaPadraoId) {
    Set<Long> desejadas = new LinkedHashSet<>(empresasIds);

    usuario.getUsuarioEmpresas().removeIf(vinculo ->
        vinculo.getEmpresa() == null || !desejadas.contains(vinculo.getEmpresa().getId()));

    Map<Long, UsuarioEmpresa> existentesPorEmpresa = usuario.getUsuarioEmpresas().stream()
        .filter(v -> v.getEmpresa() != null)
        .collect(Collectors.toMap(v -> v.getEmpresa().getId(), v -> v));

    for (Long empresaId : desejadas) {
      int isPadrao = empresaId.equals(empresaPadraoId) ? 1 : 0;
      UsuarioEmpresa existente = existentesPorEmpresa.get(empresaId);
      if (existente != null) {
        existente.setPadrao(isPadrao);
      } else {
        UsuarioEmpresa novo = UsuarioEmpresa.builder()
            .usuario(usuario)
            .empresa(empresasMap.get(empresaId))
            .padrao(isPadrao)
            .build();
        usuario.getUsuarioEmpresas().add(novo);
      }
    }
  }

  private void dispararEmailConfirmacao(Usuario usuario, Empresa empresaPadrao, String token) {
    String emailDestino = usuario.getEmail();
    String nomeUsuario = usuario.getNome();
    String perfisDescricao = usuario.getPerfis().stream()
        .map(this::formatarRotuloPerfil)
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

  private boolean ehProprioUsuarioLogado(Usuario usuario) {
    String emailLogado = ContextoErp.atual().getUsuarioEmail();
    return emailLogado != null && usuario.getEmail() != null && emailLogado.equalsIgnoreCase(usuario.getEmail());
  }

  private boolean possuiSolicitacaoEmAndamento(Usuario usuario) {
    return usuario.getTokenAlteracaoSenha() != null || usuario.getTokenAlteracaoEmail() != null;
  }

  private boolean possuiPerfilAdmin(Usuario usuario) {
    return usuario.getPerfis() != null && usuario.getPerfis().stream()
        .anyMatch(perfil -> perfil.getNome() != null && "ROLE_ADMIN".equalsIgnoreCase(perfil.getNome()));
  }

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("O nome do usuário é obrigatório.");
    }
    return nome.trim();
  }

  private String normalizarEmail(String email) {
    if (email == null || email.trim().isEmpty()) {
      throw new BusinessException("O e-mail do usuário é obrigatório.");
    }
    return email.trim().toLowerCase(Locale.ROOT);
  }

  private String formatarRotuloPerfil(Perfil perfil) {
    if (perfil == null) {
      return "";
    }
    if (perfil.getDescricao() != null && !perfil.getDescricao().isBlank()) {
      return perfil.getDescricao();
    }
    return perfil.getNome();
  }

  private String formatarRotuloEmpresa(Empresa empresa) {
    if (empresa == null) {
      return "-";
    }
    if (empresa.getNomeFantasia() != null && !empresa.getNomeFantasia().isBlank()) {
      return empresa.getNomeFantasia();
    }
    return empresa.getRazaoSocial();
  }
}
