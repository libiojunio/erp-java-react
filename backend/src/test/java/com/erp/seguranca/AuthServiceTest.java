package com.erp.seguranca;

import com.erp.comum.exception.BusinessException;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.repository.EmpresaRepository;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.UsuarioEmpresa;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.LoginRequest;
import com.erp.seguranca.dto.LoginResponse;
import com.erp.seguranca.dto.ReenvioConfirmacaoResponse;
import com.erp.seguranca.jwt.JwtService;
import com.erp.seguranca.repository.UsuarioEmpresaRepository;
import com.erp.seguranca.repository.UsuarioRepository;
import com.erp.seguranca.service.AuthService;
import com.erp.seguranca.service.UsuarioContaService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

  @Mock
  private UsuarioRepository usuarioRepository;

  @Mock
  private UsuarioEmpresaRepository usuarioEmpresaRepository;

  @Mock
  private EmpresaRepository empresaRepository;

  @Mock
  private UsuarioContaService usuarioContaService;

  @Mock
  private PasswordEncoder passwordEncoder;

  @Mock
  private JwtService jwtService;

  @InjectMocks
  private AuthService authService;

  private Usuario usuario;
  private Empresa empresa;
  private UsuarioEmpresa usuarioEmpresa;

  @BeforeEach
  void setUp() {
    Perfil perfil = Perfil.builder().id(1L).nome("ROLE_ADMIN").build();

    usuario = Usuario.builder()
        .id(1L)
        .nome("Administrador Master")
        .email("admin@erp.com")
        .senha("hash_senha")
        .situacao(SituacaoUsuarioEnum.ATIVO)
        .emailConfirmado(true)
        .perfis(Set.of(perfil))
        .build();

    empresa = Empresa.builder()
        .id(1L)
        .razaoSocial("EMPRESA MATRIZ EXEMPLO LTDA")
        .nomeFantasia("Matriz ERP")
        .cnpj("12345678000195")
        .situacao(SituacaoEmpresaEnum.ATIVO)
        .build();

    usuarioEmpresa = UsuarioEmpresa.builder()
        .id(1L)
        .usuario(usuario)
        .empresa(empresa)
        .padrao(1)
        .build();
  }

  @Test
  @DisplayName("Deve autenticar com sucesso e retornar token e empresa ativa")
  void deveAutenticarComSucesso() {
    LoginRequest request = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("admin123")
        .build();

    when(usuarioRepository.findByEmail("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(passwordEncoder.matches("admin123", "hash_senha")).thenReturn(true);
    when(usuarioEmpresaRepository.findByUsuarioId(1L)).thenReturn(List.of(usuarioEmpresa));
    when(jwtService.gerarToken(any(), anyString(), anyString(), any(), any())).thenReturn("mocked.jwt.token");

    LoginResponse response = authService.login(request);

    assertNotNull(response);
    assertEquals("mocked.jwt.token", response.getToken());
    assertEquals("admin@erp.com", response.getUsuario().getEmail());
    assertEquals(1L, response.getEmpresaAtiva().getId());
    assertEquals("Matriz ERP", response.getEmpresaAtiva().getNomeFantasia());
  }

  @Test
  @DisplayName("Deve falhar autenticação com senha incorreta")
  void deveFalharComSenhaIncorreta() {
    LoginRequest request = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("senha_errada")
        .build();

    when(usuarioRepository.findByEmail("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(passwordEncoder.matches("senha_errada", "hash_senha")).thenReturn(false);

    assertThrows(BadCredentialsException.class, () -> authService.login(request));
  }

  @Test
  @DisplayName("Deve rejeitar login se usuário não possui vínculo com nenhuma empresa")
  void deveRejeitarLoginSemEmpresaVinculada() {
    LoginRequest request = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("admin123")
        .build();

    when(usuarioRepository.findByEmail("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(passwordEncoder.matches("admin123", "hash_senha")).thenReturn(true);
    when(usuarioEmpresaRepository.findByUsuarioId(1L)).thenReturn(Collections.emptyList());

    assertThrows(BusinessException.class, () -> authService.login(request));
  }

  @Test
  @DisplayName("Deve bloquear usuário após 5 tentativas consecutivas de senha incorreta")
  void deveBloquearUsuarioAposCincoTentativasInvalidas() {
    LoginRequest requestErrado = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("senha_errada")
        .build();

    when(usuarioRepository.findByEmail("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(passwordEncoder.matches("senha_errada", "hash_senha")).thenReturn(false);

    for (int tentativa = 1; tentativa <= 4; tentativa++) {
      assertThrows(BadCredentialsException.class, () -> authService.login(requestErrado));
      assertEquals(tentativa, usuario.getTentativasLoginFalhas());
      assertEquals(SituacaoUsuarioEnum.ATIVO, usuario.getSituacao());
    }

    assertThrows(BusinessException.class, () -> authService.login(requestErrado));
    assertEquals(5, usuario.getTentativasLoginFalhas());
    assertEquals(SituacaoUsuarioEnum.BLOQUEADO, usuario.getSituacao());
    assertNotNull(usuario.getBloqueadoEm());

    LoginRequest requestCorreto = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("admin123")
        .build();
    assertThrows(BusinessException.class, () -> authService.login(requestCorreto));
  }

  @Test
  @DisplayName("Deve zerar contador de tentativas inválidas após login bem-sucedido")
  void deveZerarContadorTentativasAoAutenticar() {
    usuario.setTentativasLoginFalhas(3);
    LoginRequest request = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("admin123")
        .build();

    when(usuarioRepository.findByEmail("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(passwordEncoder.matches("admin123", "hash_senha")).thenReturn(true);
    when(usuarioEmpresaRepository.findByUsuarioId(1L)).thenReturn(List.of(usuarioEmpresa));
    when(jwtService.gerarToken(any(), anyString(), anyString(), any(), any())).thenReturn("mocked.jwt.token");

    authService.login(request);

    assertEquals(0, usuario.getTentativasLoginFalhas());
    verify(usuarioRepository, times(1)).save(usuario);
  }

  @Test
  @DisplayName("Deve permitir login sem confirmação de e-mail enquanto exigência provisória estiver desabilitada")
  void devePermitirLoginSemConfirmarEmailQuandoExigenciaDesabilitada() {
    usuario.setEmailConfirmado(false);

    LoginRequest request = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("admin123")
        .build();

    when(usuarioRepository.findByEmail("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(passwordEncoder.matches("admin123", "hash_senha")).thenReturn(true);
    when(usuarioEmpresaRepository.findByUsuarioId(1L)).thenReturn(List.of(usuarioEmpresa));
    when(jwtService.gerarToken(any(), anyString(), anyString(), any(), any())).thenReturn("mocked.jwt.token");

    LoginResponse response = authService.login(request);

    assertNotNull(response);
    assertEquals("mocked.jwt.token", response.getToken());
  }

  @Test
  @DisplayName("Deve permitir reenviar confirmação no máximo 3 vezes e orientar suporte após atingir limite")
  void deveLimitarReenvioConfirmacaoEmTresVezes() {
    ReflectionTestUtils.setField(authService, "exigirEmailConfirmado", true);
    usuario.setEmailConfirmado(false);
    usuario.setReenviosConfirmacao(0);

    LoginRequest loginRequest = LoginRequest.builder()
        .email("admin@erp.com")
        .senha("admin123")
        .build();

    when(usuarioRepository.findByEmail("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(usuarioRepository.findByEmailIgnoreCase("admin@erp.com")).thenReturn(Optional.of(usuario));
    when(usuarioContaService.prepararEReenviarConfirmacao(usuario, false)).thenReturn(usuario);

    BusinessException erroLogin = assertThrows(BusinessException.class, () -> authService.login(loginRequest));
    assertTrue(erroLogin.getMessage().contains("Cadastro pendente de confirmação de e-mail."));
    assertFalse(erroLogin.getMessage().contains("Limite máximo"));

    for (int tentativa = 1; tentativa <= 3; tentativa++) {
      ReenvioConfirmacaoResponse resp = authService.reenviarConfirmacaoCadastroPorEmail("admin@erp.com");
      assertEquals(tentativa, resp.getReenviosRealizados());
      assertEquals(3, resp.getLimiteReenvios());
      assertEquals(3 - tentativa, resp.getReenviosRestantes());
      assertEquals(tentativa, usuario.getReenviosConfirmacao());
    }

    BusinessException erroQuartoReenvio = assertThrows(
        BusinessException.class,
        () -> authService.reenviarConfirmacaoCadastroPorEmail("admin@erp.com")
    );
    assertTrue(erroQuartoReenvio.getMessage().contains("administrador"));

    BusinessException erroLoginLimite = assertThrows(BusinessException.class, () -> authService.login(loginRequest));
    assertTrue(erroLoginLimite.getMessage().contains("Limite máximo"));
    assertTrue(erroLoginLimite.getMessage().contains("administrador"));

    verify(usuarioContaService, times(3)).prepararEReenviarConfirmacao(usuario, false);
  }

  @Test
  @DisplayName("Deve zerar contador de reenvios ao confirmar cadastro pelo token")
  void deveZerarReenviosAoConfirmarCadastro() {
    usuario.setEmailConfirmado(false);
    usuario.setReenviosConfirmacao(3);
    usuario.setTokenConfirmacao("token-valido");

    when(usuarioRepository.findByTokenConfirmacao("token-valido")).thenReturn(Optional.of(usuario));

    authService.confirmarCadastro("token-valido");

    assertTrue(usuario.getEmailConfirmado());
    assertEquals(0, usuario.getReenviosConfirmacao());
    assertNull(usuario.getTokenConfirmacao());
    verify(usuarioRepository).save(usuario);
  }
}
