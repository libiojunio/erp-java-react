package com.erp.seguranca;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.service.EmailService;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.repository.EmpresaRepository;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.enums.PermissaoSistemaEnum;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.AlterarEmailUsuarioRequest;
import com.erp.seguranca.dto.AlterarSenhaUsuarioRequest;
import com.erp.seguranca.dto.ConfirmacaoCadastroResponse;
import com.erp.seguranca.dto.LoginRequest;
import com.erp.seguranca.dto.PerfilRequest;
import com.erp.seguranca.dto.PerfilResponse;
import com.erp.seguranca.dto.UsuarioRequest;
import com.erp.seguranca.dto.UsuarioResponse;
import com.erp.seguranca.jwt.JwtService;
import com.erp.seguranca.repository.PerfilRepository;
import com.erp.seguranca.repository.UsuarioEmpresaRepository;
import com.erp.seguranca.repository.UsuarioRepository;
import com.erp.seguranca.service.AuthService;
import com.erp.seguranca.service.PerfilService;
import com.erp.seguranca.service.UserDetailsServiceImpl;
import com.erp.seguranca.service.UsuarioContaService;
import com.erp.seguranca.service.UsuarioService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsuarioPerfilServiceTest {

  @Mock
  private PerfilRepository perfilRepository;

  @Mock
  private UsuarioRepository usuarioRepository;

  @Mock
  private EmpresaRepository empresaRepository;

  @Mock
  private UsuarioEmpresaRepository usuarioEmpresaRepository;

  @Mock
  private PasswordEncoder passwordEncoder;

  @Mock
  private EmailService emailService;

  @Mock
  private JwtService jwtService;

  @InjectMocks
  private PerfilService perfilService;

  private UsuarioContaService usuarioContaService;

  private UsuarioService usuarioService;

  @InjectMocks
  private AuthService authService;

  @BeforeEach
  void setUpUsuarioServices() {
    usuarioContaService = new UsuarioContaService(usuarioRepository, passwordEncoder, emailService);
    usuarioService = new UsuarioService(
        usuarioRepository,
        perfilRepository,
        empresaRepository,
        passwordEncoder,
        usuarioContaService
    );
  }

  @AfterEach
  void limparContextoSeguranca() {
    SecurityContextHolder.clearContext();
  }

  @Test
  @DisplayName("Deve normalizar código ao criar perfil e impedir exclusão quando houver usuários vinculados")
  void deveCriarPerfilEImpedirExclusaoEmUso() {
    PerfilRequest request = PerfilRequest.builder()
        .nome("Gerente Financeiro")
        .descricao("Gerente Financeiro")
        .build();

    when(perfilRepository.existsByNomeIgnoreCase("ROLE_GERENTE_FINANCEIRO")).thenReturn(false);
    when(perfilRepository.save(any(Perfil.class))).thenAnswer(inv -> {
      Perfil p = inv.getArgument(0);
      p.setId(3L);
      return p;
    });

    PerfilResponse response = perfilService.criar(request);
    assertEquals(3L, response.getId());
    assertEquals("ROLE_GERENTE_FINANCEIRO", response.getNome());
    assertEquals("ATIVO", response.getSituacao());

    Perfil salvo = Perfil.builder()
        .id(3L)
        .nome("ROLE_GERENTE_FINANCEIRO")
        .descricao("Gerente Financeiro")
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();
    when(perfilRepository.findById(3L)).thenReturn(Optional.of(salvo));
    when(perfilRepository.existsUsuarioVinculado(3L)).thenReturn(true);

    assertThrows(BusinessException.class, () -> perfilService.deletar(3L));
    verify(perfilRepository, never()).delete(any(Perfil.class));
  }

  @Test
  @DisplayName("Deve cadastrar usuário, enviar e-mail de confirmação e exigir confirmação por e-mail ao alterar senha")
  void deveCadastrarUsuarioEnviarEmailEAlterarSenha() {
    Perfil perfilAtendente = Perfil.builder()
        .id(2L)
        .nome("ROLE_ATENDENTE")
        .descricao("Atendente de Balcão")
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();
    Empresa empresaMatriz = Empresa.builder()
        .id(1L)
        .razaoSocial("EMPRESA MATRIZ EXEMPLO LTDA")
        .nomeFantasia("Matriz ERP")
        .build();

    UsuarioRequest request = UsuarioRequest.builder()
        .nome("Carlos Silva")
        .email("Carlos.Silva@Empresa.com.br")
        .senha("Senha123!")
        .perfisIds(List.of(2L))
        .empresasIds(List.of(1L))
        .empresaPadraoId(1L)
        .enviarEmailConfirmacao(true)
        .build();

    when(usuarioRepository.existsByEmailIgnoreCase("carlos.silva@empresa.com.br")).thenReturn(false);
    when(perfilRepository.findAllById(any())).thenReturn(List.of(perfilAtendente));
    when(empresaRepository.findAllById(any())).thenReturn(List.of(empresaMatriz));
    when(passwordEncoder.encode("Senha123!")).thenReturn("hash_inicial");
    when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> {
      Usuario u = inv.getArgument(0);
      u.setId(15L);
      return u;
    });

    UsuarioResponse response = usuarioService.criar(request);
    assertEquals(15L, response.getId());
    assertEquals("carlos.silva@empresa.com.br", response.getEmail());
    assertFalse(Boolean.TRUE.equals(response.getEmailConfirmado()));

    verify(emailService, times(1)).enviarEmailConfirmacaoCadastro(
        eq("carlos.silva@empresa.com.br"),
        eq("Carlos Silva"),
        eq("Atendente de Balcão"),
        eq("Matriz ERP"),
        contains("/confirmar-cadastro?token=")
    );

    Usuario salvo = Usuario.builder()
        .id(15L)
        .nome("Carlos Silva")
        .email("carlos.silva@empresa.com.br")
        .senha("hash_inicial")
        .perfis(Set.of(perfilAtendente))
        .build();
    when(usuarioRepository.findDetalhesById(15L)).thenReturn(Optional.of(salvo));
    when(passwordEncoder.encode("NovaSenha123!")).thenReturn("hash_nova");

    UsuarioResponse altResponse = usuarioContaService.alterarSenha(15L, AlterarSenhaUsuarioRequest.builder()
        .novaSenha("NovaSenha123!")
        .confirmarNovaSenha("NovaSenha123!")
        .build());

    assertEquals("hash_inicial", salvo.getSenha());
    assertEquals("hash_nova", salvo.getSenhaPendente());
    assertNotNull(salvo.getTokenAlteracaoSenha());
    assertTrue(Boolean.TRUE.equals(altResponse.getAlteracaoSenhaPendente()));

    verify(emailService, times(1)).enviarEmailConfirmacaoAlteracaoSenha(
        eq("carlos.silva@empresa.com.br"),
        eq("Carlos Silva"),
        contains("/confirmar-alteracao-senha?token=")
    );

    String tokenSenha = salvo.getTokenAlteracaoSenha();
    when(usuarioRepository.findByTokenAlteracaoSenha(tokenSenha)).thenReturn(Optional.of(salvo));
    ConfirmacaoCadastroResponse confirmacaoSenha = authService.confirmarAlteracaoSenha(tokenSenha);

    assertEquals("carlos.silva@empresa.com.br", confirmacaoSenha.getEmail());
    assertEquals("hash_nova", salvo.getSenha());
    assertNull(salvo.getSenhaPendente());
    assertNull(salvo.getTokenAlteracaoSenha());
  }

  @Test
  @DisplayName("Deve impedir autoexclusão do admin logado")
  void deveImpedirAutoexclusaoAdminLogado() {
    SecurityContextHolder.getContext().setAuthentication(
        new UsernamePasswordAuthenticationToken("admin@erp.com", null, List.of())
    );

    Usuario admin = Usuario.builder()
        .id(1L)
        .nome("Administrador Master")
        .email("admin@erp.com")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .build();
    when(usuarioRepository.findById(1L)).thenReturn(Optional.of(admin));

    assertThrows(BusinessException.class, () -> usuarioService.deletar(1L));
    verify(usuarioRepository, never()).delete(any(Usuario.class));
  }

  @Test
  @DisplayName("Deve bloquear login antes da confirmação de e-mail e liberar após validar token")
  void deveBloquearLoginPendenteELiberarAposConfirmarToken() {
    ReflectionTestUtils.setField(authService, "exigirEmailConfirmado", true);
    Usuario pendente = Usuario.builder()
        .id(15L)
        .nome("Carlos Silva")
        .email("carlos.silva@empresa.com.br")
        .senha("hash_senha")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .emailConfirmado(false)
        .tokenConfirmacao("token-123")
        .tokenConfirmacaoExpiraEm(LocalDateTime.now().plusHours(12))
        .build();

    when(usuarioRepository.findByEmail("carlos.silva@empresa.com.br")).thenReturn(Optional.of(pendente));
    LoginRequest loginReq = new LoginRequest("carlos.silva@empresa.com.br", "Senha123!");
    assertThrows(BusinessException.class, () -> authService.login(loginReq));

    when(usuarioRepository.findByTokenConfirmacao("token-123")).thenReturn(Optional.of(pendente));
    ConfirmacaoCadastroResponse confirmacao = authService.confirmarCadastro("token-123");

    assertEquals("carlos.silva@empresa.com.br", confirmacao.getEmail());
    assertTrue(Boolean.TRUE.equals(pendente.getEmailConfirmado()));
    assertNull(pendente.getTokenConfirmacao());
    assertNotNull(confirmacao.getConfirmadoEm());
  }

  @Test
  @DisplayName("Deve propagar erro de envio de e-mail para exibição na tela ao solicitar alteração de senha")
  void devePropagarErroEmailAoAlterarSenha() {
    Usuario usuario = Usuario.builder()
        .id(15L)
        .nome("Carlos Silva")
        .email("carlos.silva@empresa.com.br")
        .senha("hash_inicial")
        .perfis(Set.of())
        .build();

    when(usuarioRepository.findDetalhesById(15L)).thenReturn(Optional.of(usuario));
    when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));
    when(passwordEncoder.encode("NovaSenha123!")).thenReturn("hash_nova");
    doThrow(new BusinessException("Falha de autenticação SMTP"))
        .when(emailService).enviarEmailConfirmacaoAlteracaoSenha(anyString(), anyString(), anyString());

    BusinessException ex = assertThrows(BusinessException.class, () ->
        usuarioContaService.alterarSenha(15L, AlterarSenhaUsuarioRequest.builder()
            .novaSenha("NovaSenha123!")
            .confirmarNovaSenha("NovaSenha123!")
            .build()));

    assertTrue(ex.getMessage().contains("Falha de autenticação SMTP"));
  }

  @Test
  @DisplayName("Deve reenviar confirmação de senha pendente e gerenciar troca de e-mail via e-mail antigo")
  void deveReenviarConfirmacaoSenhaETrocarEmailComConfirmacaoNoAntigo() {
    Usuario usuario = Usuario.builder()
        .id(20L)
        .nome("Maria Souza")
        .email("antigo@empresa.com.br")
        .senha("hash_atual")
        .senhaPendente("hash_nova")
        .tokenAlteracaoSenha("token-senha-1")
        .tokenAlteracaoSenhaExpiraEm(LocalDateTime.now().plusHours(12))
        .emailConfirmado(true)
        .perfis(Set.of())
        .build();

    when(usuarioRepository.findDetalhesById(20L)).thenReturn(Optional.of(usuario));
    when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));
    when(usuarioRepository.existsByEmailIgnoreCaseAndIdNot("novo@empresa.com.br", 20L)).thenReturn(false);

    usuarioContaService.reenviarConfirmacaoAlteracaoSenha(20L);
    verify(emailService, times(1)).enviarEmailConfirmacaoAlteracaoSenha(
        eq("antigo@empresa.com.br"),
        eq("Maria Souza"),
        contains("/confirmar-alteracao-senha?token=")
    );

    UsuarioResponse respEmail = usuarioContaService.alterarEmail(
        20L,
        AlterarEmailUsuarioRequest.builder().novoEmail("Novo@Empresa.com.br").build()
    );
    assertTrue(Boolean.TRUE.equals(respEmail.getAlteracaoEmailPendente()));
    assertEquals("novo@empresa.com.br", respEmail.getEmailPendente());
    assertEquals("antigo@empresa.com.br", usuario.getEmail());

    verify(emailService, times(1)).enviarEmailConfirmacaoAlteracaoEmail(
        eq("antigo@empresa.com.br"),
        eq("Maria Souza"),
        eq("novo@empresa.com.br"),
        contains("/confirmar-alteracao-email?token=")
    );

    usuarioContaService.reenviarConfirmacaoAlteracaoEmail(20L);
    verify(emailService, times(2)).enviarEmailConfirmacaoAlteracaoEmail(
        eq("antigo@empresa.com.br"),
        eq("Maria Souza"),
        eq("novo@empresa.com.br"),
        contains("/confirmar-alteracao-email?token=")
    );

    String tokenEmail = usuario.getTokenAlteracaoEmail();
    when(usuarioRepository.findByTokenAlteracaoEmail(tokenEmail)).thenReturn(Optional.of(usuario));
    when(usuarioRepository.existsByEmailIgnoreCaseAndIdNot("novo@empresa.com.br", 20L)).thenReturn(false);

    ConfirmacaoCadastroResponse confirmacaoEmail = authService.confirmarAlteracaoEmail(tokenEmail);
    assertEquals("novo@empresa.com.br", confirmacaoEmail.getEmail());
    assertEquals("novo@empresa.com.br", usuario.getEmail());
    assertNull(usuario.getEmailPendente());
    assertNull(usuario.getTokenAlteracaoEmail());
  }

  @Test
  @DisplayName("Deve permitir apenas desbloqueio administrativo para usuário bloqueado por tentativas")
  void deveDesbloquearAcessoAdministrativamente() {
    Usuario bloqueado = Usuario.builder()
        .id(30L)
        .nome("João Bloqueado")
        .email("joao@empresa.com.br")
        .situacao(SituacaoUsuarioEnum.BLOQUEADO)
        .tentativasLoginFalhas(5)
        .bloqueadoEm(LocalDateTime.now())
        .perfis(Set.of())
        .build();

    when(usuarioRepository.findDetalhesById(30L)).thenReturn(Optional.of(bloqueado));
    when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

    assertThrows(BusinessException.class, () -> usuarioService.alterarSituacao(30L, "ATIVO"));

    UsuarioResponse response = usuarioContaService.desbloquearAcesso(30L);
    assertEquals("ATIVO", response.getSituacao());
    assertEquals(0, response.getTentativasLoginFalhas());
    assertNull(response.getBloqueadoEm());
  }

  @Test
  @DisplayName("Deve cancelar solicitações pendentes de troca de senha e troca de e-mail")
  void deveCancelarSolicitacoesPendentesDeSenhaEEmail() {
    Usuario usuario = Usuario.builder()
        .id(40L)
        .nome("Ana Paula")
        .email("ana@empresa.com.br")
        .senha("hash_atual")
        .senhaPendente("hash_pendente")
        .tokenAlteracaoSenha("tok-senha")
        .tokenAlteracaoSenhaExpiraEm(LocalDateTime.now().plusHours(10))
        .emailPendente("ana.nova@empresa.com.br")
        .tokenAlteracaoEmail("tok-email")
        .tokenAlteracaoEmailExpiraEm(LocalDateTime.now().plusHours(10))
        .perfis(Set.of())
        .build();

    when(usuarioRepository.findDetalhesById(40L)).thenReturn(Optional.of(usuario));
    when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

    UsuarioResponse respSenha = usuarioContaService.cancelarAlteracaoSenha(40L);
    assertFalse(Boolean.TRUE.equals(respSenha.getAlteracaoSenhaPendente()));
    assertNull(usuario.getSenhaPendente());
    assertNull(usuario.getTokenAlteracaoSenha());
    assertEquals("hash_atual", usuario.getSenha());

    UsuarioResponse respEmail = usuarioContaService.cancelarAlteracaoEmail(40L);
    assertFalse(Boolean.TRUE.equals(respEmail.getAlteracaoEmailPendente()));
    assertNull(respEmail.getEmailPendente());
    assertNull(usuario.getEmailPendente());
    assertNull(usuario.getTokenAlteracaoEmail());
    assertEquals("ana@empresa.com.br", usuario.getEmail());

    assertThrows(BusinessException.class, () -> usuarioContaService.cancelarAlteracaoSenha(40L));
    assertThrows(BusinessException.class, () -> usuarioContaService.cancelarAlteracaoEmail(40L));
  }

  @Test
  @DisplayName("Deve rejeitar senhas fracas que não atendem à política mínima de segurança")
  void deveRejeitarSenhasFracas() {
    List<String> senhasFracas = List.of(
        "Abc1!",
        "semmaiuscula1!",
        "SemNumero!!",
        "SemEspecial123"
    );

    for (String senhaFraca : senhasFracas) {
      assertThrows(BusinessException.class, () ->
          usuarioContaService.alterarSenha(15L, AlterarSenhaUsuarioRequest.builder()
              .novaSenha(senhaFraca)
              .confirmarNovaSenha(senhaFraca)
              .build()));
    }
  }

  @Test
  @DisplayName("Deve impedir inativação ou exclusão com alteração pendente ou sendo único administrador ativo")
  void deveImpedirInativacaoOuExclusaoQuandoPendenteOuUnicoAdmin() {
    Usuario usuarioPendente = Usuario.builder()
        .id(50L)
        .nome("Usuário Pendente")
        .email("pendente@empresa.com.br")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .tokenAlteracaoEmail("tok-email")
        .perfis(Set.of())
        .build();

    when(usuarioRepository.findDetalhesById(50L)).thenReturn(Optional.of(usuarioPendente));
    when(usuarioRepository.findById(50L)).thenReturn(Optional.of(usuarioPendente));
    assertThrows(BusinessException.class, () -> usuarioService.alterarSituacao(50L, "INATIVO"));
    assertThrows(BusinessException.class, () -> usuarioService.deletar(50L));

    Perfil adminPerfil = Perfil.builder().id(1L).nome("ROLE_ADMIN").build();
    Usuario ultimoAdmin = Usuario.builder()
        .id(51L)
        .nome("Admin Único")
        .email("admin2@empresa.com.br")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .perfis(Set.of(adminPerfil))
        .build();

    when(usuarioRepository.findDetalhesById(51L)).thenReturn(Optional.of(ultimoAdmin));
    when(usuarioRepository.findById(51L)).thenReturn(Optional.of(ultimoAdmin));
    when(usuarioRepository.countByPerfilAdminAndSituacao(SituacaoUsuarioEnum.ATIVO)).thenReturn(1L);

    assertThrows(BusinessException.class, () -> usuarioService.alterarSituacao(51L, "INATIVO"));
    assertThrows(BusinessException.class, () -> usuarioService.deletar(51L));
    verify(usuarioRepository, never()).delete(any(Usuario.class));
  }

  @Test
  @DisplayName("Deve expandir permissões de escrita para incluir leitura implícita e vincular usuários ao perfil")
  void deveGerenciarPermissoesEUsuariosNoPerfil() {
    Usuario usuarioCarlos = Usuario.builder()
        .id(15L)
        .nome("Carlos Silva")
        .email("carlos@empresa.com.br")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .perfis(new java.util.LinkedHashSet<>())
        .build();

    PerfilRequest request = PerfilRequest.builder()
        .nome("Vendedor")
        .descricao("Vendedor de Balcão")
        .permissoes(List.of("VENDAS_ESCRITA", "CLIENTES_LEITURA"))
        .usuariosIds(List.of(15L))
        .build();

    when(perfilRepository.existsByNomeIgnoreCase("ROLE_VENDEDOR")).thenReturn(false);
    when(perfilRepository.save(any(Perfil.class))).thenAnswer(inv -> {
      Perfil p = inv.getArgument(0);
      p.setId(9L);
      return p;
    });
    when(usuarioRepository.findAllById(any())).thenReturn(List.of(usuarioCarlos));
    when(usuarioRepository.findByPerfilId(9L)).thenReturn(List.of());
    when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

    PerfilResponse resp = perfilService.criar(request);

    assertEquals("ROLE_VENDEDOR", resp.getNome());
    assertTrue(resp.getPermissoes().contains("VENDAS_ESCRITA"));
    assertTrue(resp.getPermissoes().contains("VENDAS_LEITURA"));
    assertTrue(resp.getPermissoes().contains("CLIENTES_LEITURA"));
    assertFalse(resp.getPermissoes().contains("CLIENTES_ESCRITA"));
    assertEquals(List.of(15L), resp.getUsuariosIds());

    Set<String> efetivas = usuarioCarlos.obterPermissoesEfetivas();
    assertTrue(efetivas.contains("VENDAS_LEITURA"));
    assertTrue(efetivas.contains("VENDAS_ESCRITA"));
    assertTrue(efetivas.contains("CLIENTES_LEITURA"));
    assertFalse(efetivas.contains("CLIENTES_ESCRITA"));
  }

  @Test
  @DisplayName("Deve conceder todas as permissões do sistema ao usuário com ROLE_ADMIN")
  void deveConcederTodasPermissoesParaAdmin() {
    Perfil adminPerfil = Perfil.builder()
        .id(1L)
        .nome("ROLE_ADMIN")
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    Usuario admin = Usuario.builder()
        .id(1L)
        .nome("Admin")
        .email("admin@empresa.com.br")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .perfis(Set.of(adminPerfil))
        .build();

    Set<String> permissoes = admin.obterPermissoesEfetivas();
    assertEquals(PermissaoSistemaEnum.todosCodigos(), permissoes);
  }

  @Test
  @DisplayName("Deve manter constantes de permissões sincronizadas com o enum de permissões do sistema")
  void deveManterPermissoesConstantesSincronizadasComEnum() throws Exception {
    for (PermissaoSistemaEnum item : PermissaoSistemaEnum.values()) {
      String valorConstante = (String) PermissoesConstantes.class.getField(item.name()).get(null);
      assertEquals(item.name(), valorConstante);
    }
    assertEquals("ROLE_CO", PermissoesConstantes.ROLE_CO);
  }

  @Test
  @DisplayName("Deve conceder ao perfil ROLE_CO as permissões cadastradas e suas leituras implícitas")
  void deveConcederPermissoesCadastradasParaRoleCo() {
    Perfil perfilCo = Perfil.builder()
        .id(2L)
        .nome(PermissoesConstantes.ROLE_CO)
        .descricao("Dono da empresa")
        .situacao(SituacaoRegistroEnum.ATIVO)
        .permissoes(Set.of(
            PermissoesConstantes.INICIO_LEITURA,
            PermissoesConstantes.EMPRESAS_ESCRITA,
            PermissoesConstantes.VENDAS_ESCRITA
        ))
        .build();

    Usuario dono = Usuario.builder()
        .id(20L)
        .nome("Dono")
        .email("dono@empresa.com.br")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .perfis(Set.of(perfilCo))
        .build();

    Set<String> efetivas = dono.obterPermissoesEfetivas();
    assertTrue(efetivas.contains(PermissoesConstantes.INICIO_LEITURA));
    assertTrue(efetivas.contains(PermissoesConstantes.EMPRESAS_LEITURA));
    assertTrue(efetivas.contains(PermissoesConstantes.EMPRESAS_ESCRITA));
    assertTrue(efetivas.contains(PermissoesConstantes.VENDAS_LEITURA));
    assertTrue(efetivas.contains(PermissoesConstantes.VENDAS_ESCRITA));
    assertFalse(efetivas.contains(PermissoesConstantes.PERFIS_ESCRITA));

    when(usuarioRepository.findByEmail("dono@empresa.com.br")).thenReturn(Optional.of(dono));
    UserDetailsServiceImpl userDetailsService = new UserDetailsServiceImpl(usuarioRepository);
    var loaded = userDetailsService.loadUserByUsername("dono@empresa.com.br");
    assertTrue(loaded.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(PermissoesConstantes.ROLE_CO)));
    assertTrue(loaded.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(PermissoesConstantes.EMPRESAS_ESCRITA)));
    assertTrue(loaded.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(PermissoesConstantes.EMPRESAS_LEITURA)));
  }
}
