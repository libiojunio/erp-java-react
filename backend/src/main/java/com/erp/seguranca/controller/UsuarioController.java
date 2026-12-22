package com.erp.seguranca.controller;

import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.AlterarEmailUsuarioRequest;
import com.erp.seguranca.dto.AlterarSenhaUsuarioRequest;
import com.erp.seguranca.dto.UsuarioDadosIniciaisResponse;
import com.erp.seguranca.dto.UsuarioFiltroForm;
import com.erp.seguranca.dto.UsuarioRequest;
import com.erp.seguranca.dto.UsuarioResponse;
import com.erp.seguranca.service.UsuarioContaService;
import com.erp.seguranca.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
@Tag(name = "Usuários", description = "Endpoints para gerenciamento de usuários, senhas e perfis")
public class UsuarioController {

  private final UsuarioService usuarioService;
  private final UsuarioContaService usuarioContaService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_LEITURA)
  @Operation(summary = "Lista usuários paginados com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject UsuarioFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    Page<Map<String, Object>> pagina = usuarioService.listarPaginado(filtroForm, pageable);
    return ResponseEntity.ok(ApiResponse.sucesso(pagina));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_LEITURA)
  @Operation(summary = "Obtém os dados iniciais da tela de usuários (situações, perfis e empresas)")
  public ResponseEntity<ApiResponse<UsuarioDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(usuarioService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_LEITURA)
  @Operation(summary = "Busca os detalhes completos de um usuário por ID")
  public ResponseEntity<ApiResponse<UsuarioResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(usuarioService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Cadastra um novo usuário e envia e-mail de confirmação")
  public ResponseEntity<ApiResponse<UsuarioResponse>> criar(@Valid @RequestBody UsuarioRequest request) {
    UsuarioResponse criado = usuarioService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Usuário cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Atualiza dados, perfis e empresas vinculadas de um usuário")
  public ResponseEntity<ApiResponse<UsuarioResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody UsuarioRequest request) {
    UsuarioResponse atualizado = usuarioService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Usuário atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/senha")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Solicita alteração de senha e envia e-mail de confirmação ao usuário")
  public ResponseEntity<ApiResponse<UsuarioResponse>> alterarSenha(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSenhaUsuarioRequest request) {
    UsuarioResponse atualizado = usuarioContaService.alterarSenha(id, request);
    String mensagem = String.format(
        "E-mail de confirmação enviado para %s. Para que a senha seja de fato alterada, o usuário deve confirmar pelo link enviado no e-mail.",
        atualizado.getEmail()
    );
    return ResponseEntity.ok(ApiResponse.sucesso(mensagem, atualizado));
  }

  @PostMapping("/{id}/reenviar-alteracao-senha")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Reenvia o e-mail de confirmação para alteração de senha pendente")
  public ResponseEntity<ApiResponse<UsuarioResponse>> reenviarConfirmacaoAlteracaoSenha(@PathVariable Long id) {
    UsuarioResponse atualizado = usuarioContaService.reenviarConfirmacaoAlteracaoSenha(id);
    String mensagem = String.format(
        "E-mail de confirmação de alteração de senha reenviado para %s. Para que a senha seja de fato alterada, o e-mail deve ser confirmado.",
        atualizado.getEmail()
    );
    return ResponseEntity.ok(ApiResponse.sucesso(mensagem, atualizado));
  }

  @PostMapping("/{id}/cancelar-alteracao-senha")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Cancela a solicitação pendente de alteração de senha")
  public ResponseEntity<ApiResponse<UsuarioResponse>> cancelarAlteracaoSenha(@PathVariable Long id) {
    UsuarioResponse atualizado = usuarioContaService.cancelarAlteracaoSenha(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Solicitação de alteração de senha cancelada com sucesso.", atualizado));
  }

  @PatchMapping("/{id}/email")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Solicita alteração de e-mail e envia confirmação para o e-mail antigo")
  public ResponseEntity<ApiResponse<UsuarioResponse>> alterarEmail(
      @PathVariable Long id,
      @Valid @RequestBody AlterarEmailUsuarioRequest request) {
    UsuarioResponse atualizado = usuarioContaService.alterarEmail(id, request);
    String mensagem = String.format(
        "E-mail de confirmação enviado para o e-mail atual (%s). Para efetivar a troca para %s, o e-mail deve ser confirmado.",
        atualizado.getEmail(),
        atualizado.getEmailPendente()
    );
    return ResponseEntity.ok(ApiResponse.sucesso(mensagem, atualizado));
  }

  @PostMapping("/{id}/reenviar-alteracao-email")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Reenvia o e-mail de confirmação de troca de e-mail para o endereço antigo")
  public ResponseEntity<ApiResponse<UsuarioResponse>> reenviarConfirmacaoAlteracaoEmail(@PathVariable Long id) {
    UsuarioResponse atualizado = usuarioContaService.reenviarConfirmacaoAlteracaoEmail(id);
    String mensagem = String.format(
        "E-mail de confirmação de troca de e-mail reenviado para %s. Para efetivar a troca para %s, o e-mail deve ser confirmado.",
        atualizado.getEmail(),
        atualizado.getEmailPendente()
    );
    return ResponseEntity.ok(ApiResponse.sucesso(mensagem, atualizado));
  }

  @PostMapping("/{id}/cancelar-alteracao-email")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Cancela a solicitação pendente de alteração de e-mail")
  public ResponseEntity<ApiResponse<UsuarioResponse>> cancelarAlteracaoEmail(@PathVariable Long id) {
    UsuarioResponse atualizado = usuarioContaService.cancelarAlteracaoEmail(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Solicitação de alteração de e-mail cancelada com sucesso.", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Altera a situação cadastral do usuário (ATIVO, INATIVO ou BLOQUEADO)")
  public ResponseEntity<ApiResponse<UsuarioResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    UsuarioResponse atualizado = usuarioService.alterarSituacao(id, request.getSituacao());
    String msg = "Situação do usuário atualizada com sucesso!";
    if (SituacaoUsuarioEnum.ATIVO.equals(SituacaoUsuarioEnum.fromValor(request.getSituacao()))) {
      msg = "Usuário ativado com sucesso!";
    } else if (SituacaoUsuarioEnum.INATIVO.equals(SituacaoUsuarioEnum.fromValor(request.getSituacao()))) {
      msg = "Usuário inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @PostMapping("/{id}/desbloquear")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Desbloqueia o acesso de um usuário bloqueado por tentativas inválidas de senha")
  public ResponseEntity<ApiResponse<UsuarioResponse>> desbloquearAcesso(@PathVariable Long id) {
    UsuarioResponse atualizado = usuarioContaService.desbloquearAcesso(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Acesso do usuário desbloqueado com sucesso!", atualizado));
  }

  @PostMapping("/{id}/reenviar-confirmacao")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Reenvia o e-mail de confirmação de cadastro ao usuário")
  public ResponseEntity<ApiResponse<UsuarioResponse>> reenviarConfirmacao(@PathVariable Long id) {
    UsuarioResponse atualizado = usuarioContaService.reenviarConfirmacao(id);
    return ResponseEntity.ok(ApiResponse.sucesso("E-mail de confirmação reenviado com sucesso!", atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_USUARIOS_ESCRITA)
  @Operation(summary = "Exclui permanentemente um usuário")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    usuarioService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Usuário excluído com sucesso!", null));
  }
}
