package com.erp.seguranca.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.seguranca.dto.ConfirmacaoCadastroResponse;
import com.erp.seguranca.dto.ConfirmarCadastroRequest;
import com.erp.seguranca.dto.EmpresaResumoDto;
import com.erp.seguranca.dto.LoginRequest;
import com.erp.seguranca.dto.LoginResponse;
import com.erp.seguranca.dto.ReenviarConfirmacaoLoginRequest;
import com.erp.seguranca.dto.ReenvioConfirmacaoResponse;
import com.erp.seguranca.dto.TrocaEmpresaRequest;
import com.erp.seguranca.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação", description = "Endpoints para autenticação e gestão de sessão")
public class AuthController {

  private final AuthService authService;

  @PostMapping("/login")
  @Operation(summary = "Realiza o login e retorna o token JWT com empresa padrão e permissões")
  public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
    LoginResponse response = authService.login(request);
    return ResponseEntity.ok(ApiResponse.sucesso("Login realizado com sucesso", response));
  }

  @PostMapping("/empresa-ativa")
  @Operation(summary = "Troca a empresa ativa da sessão e gera um novo token JWT")
  public ResponseEntity<ApiResponse<LoginResponse>> trocarEmpresaAtiva(@Valid @RequestBody TrocaEmpresaRequest request) {
    LoginResponse response = authService.trocarEmpresaAtiva(request.getEmpresaId());
    return ResponseEntity.ok(ApiResponse.sucesso("Empresa ativa alterada com sucesso", response));
  }

  @GetMapping("/me")
  @Operation(summary = "Obtém os dados do usuário autenticado e a empresa ativa da sessão")
  public ResponseEntity<ApiResponse<LoginResponse>> obterUsuarioLogado() {
    LoginResponse response = authService.obterUsuarioAutenticado();
    return ResponseEntity.ok(ApiResponse.sucesso(response));
  }

  @GetMapping("/minhas-empresas")
  @Operation(summary = "Lista as empresas associadas ao usuário autenticado para troca de empresa sob demanda")
  public ResponseEntity<ApiResponse<List<EmpresaResumoDto>>> listarMinhasEmpresas() {
    List<EmpresaResumoDto> empresas = authService.listarEmpresasDoUsuarioLogado();
    return ResponseEntity.ok(ApiResponse.sucesso(empresas));
  }

  @PostMapping("/confirmar-cadastro")
  @Operation(summary = "Confirma o cadastro do usuário utilizando o token recebido por e-mail")
  public ResponseEntity<ApiResponse<ConfirmacaoCadastroResponse>> confirmarCadastro(
      @Valid @RequestBody ConfirmarCadastroRequest request) {
    ConfirmacaoCadastroResponse response = authService.confirmarCadastro(request.getToken());
    return ResponseEntity.ok(ApiResponse.sucesso("Cadastro confirmado com sucesso!", response));
  }

  @PostMapping("/reenviar-confirmacao")
  @Operation(summary = "Reenvia o e-mail de confirmação de cadastro pela tela de login (máximo 3 vezes)")
  public ResponseEntity<ApiResponse<ReenvioConfirmacaoResponse>> reenviarConfirmacaoLogin(
      @Valid @RequestBody ReenviarConfirmacaoLoginRequest request) {
    ReenvioConfirmacaoResponse response = authService.reenviarConfirmacaoCadastroPorEmail(request.getEmail());
    String mensagem = String.format(
        "E-mail de confirmação reenviado com sucesso (%d de %d). Verifique sua caixa de entrada.",
        response.getReenviosRealizados(),
        response.getLimiteReenvios()
    );
    return ResponseEntity.ok(ApiResponse.sucesso(mensagem, response));
  }

  @PostMapping("/confirmar-alteracao-senha")
  @Operation(summary = "Confirma e efetiva a alteração de senha utilizando o token recebido por e-mail")
  public ResponseEntity<ApiResponse<ConfirmacaoCadastroResponse>> confirmarAlteracaoSenha(
      @Valid @RequestBody ConfirmarCadastroRequest request) {
    ConfirmacaoCadastroResponse response = authService.confirmarAlteracaoSenha(request.getToken());
    return ResponseEntity.ok(ApiResponse.sucesso("Alteração de senha confirmada com sucesso!", response));
  }

  @PostMapping("/confirmar-alteracao-email")
  @Operation(summary = "Confirma e efetiva a alteração de e-mail utilizando o token enviado ao e-mail antigo")
  public ResponseEntity<ApiResponse<ConfirmacaoCadastroResponse>> confirmarAlteracaoEmail(
      @Valid @RequestBody ConfirmarCadastroRequest request) {
    ConfirmacaoCadastroResponse response = authService.confirmarAlteracaoEmail(request.getToken());
    return ResponseEntity.ok(ApiResponse.sucesso("Alteração de e-mail confirmada com sucesso!", response));
  }
}
