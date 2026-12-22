package com.erp.cliente.controller;

import com.erp.cliente.domain.enums.SituacaoClienteEnum;
import com.erp.cliente.dto.*;
import com.erp.cliente.service.ClienteService;
import com.erp.comum.dto.ApiResponse;
import com.erp.seguranca.constants.PermissoesConstantes;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clientes")
@RequiredArgsConstructor
@Tag(name = "Clientes", description = "Endpoints para gerenciamento do cadastro de clientes (PF e PJ)")
public class ClienteController {

  private final ClienteService clienteService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_LEITURA)
  @Operation(summary = "Lista clientes da empresa ativa com suporte a formulário de busca, filtro por situação e paginação")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarClientes(
      @ParameterObject ClienteFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = org.springframework.data.domain.Sort.Direction.DESC) Pageable pageable) {

    Page<Map<String, Object>> pagina = clienteService.listarPaginado(filtroForm, pageable);
    return ResponseEntity.ok(ApiResponse.sucesso(pagina));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_LEITURA)
  @Operation(summary = "Obtém os dados iniciais e opções para campos select da tela de clientes")
  public ResponseEntity<ApiResponse<ClienteDadosIniciaisResponse>> obterDadosIniciais() {
    ClienteDadosIniciaisResponse dadosIniciais = clienteService.obterDadosIniciais();
    return ResponseEntity.ok(ApiResponse.sucesso(dadosIniciais));
  }

  @GetMapping("/buscar")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_CONSULTA)
  @Operation(summary = "Busca clientes ativos por nome (mínimo 3 caracteres, máximo 50 registros)")
  public ResponseEntity<ApiResponse<List<Map<String, Object>>>> buscarPorNome(
      @RequestParam(required = false) String termo,
      @RequestParam(required = false, defaultValue = "50") Integer limite) {
    List<Map<String, Object>> clientes = clienteService.buscarPorNome(termo, limite);
    return ResponseEntity.ok(ApiResponse.sucesso(clientes));
  }

  @GetMapping("/todos")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_CONSULTA)
  @Operation(summary = "Lista todos os clientes da empresa ativa sem paginação")
  public ResponseEntity<ApiResponse<List<ClienteResponse>>> listarTodos() {
    List<ClienteResponse> clientes = clienteService.listarTodos();
    return ResponseEntity.ok(ApiResponse.sucesso(clientes));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_LEITURA)
  @Operation(summary = "Busca detalhes de um cliente da empresa ativa")
  public ResponseEntity<ApiResponse<ClienteResponse>> buscarPorId(@PathVariable Long id) {
    ClienteResponse cliente = clienteService.buscarPorId(id);
    return ResponseEntity.ok(ApiResponse.sucesso(cliente));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_EDICAO)
  @Operation(summary = "Cadastra um novo cliente para a empresa ativa")
  public ResponseEntity<ApiResponse<ClienteResponse>> criar(@Valid @RequestBody ClienteRequest request) {
    ClienteResponse criado = clienteService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Cliente cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_EDICAO)
  @Operation(summary = "Atualiza os dados de um cliente existente")
  public ResponseEntity<ApiResponse<ClienteResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody ClienteRequest request) {
    ClienteResponse atualizado = clienteService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Cliente atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_ESCRITA)
  @Operation(summary = "Inativa ou reativa um cliente (exclusão lógica)")
  public ResponseEntity<ApiResponse<ClienteResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoClienteRequest request) {
    ClienteResponse atualizado = clienteService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoClienteEnum.ATIVO.equals(SituacaoClienteEnum.fromValor(request.getSituacao()))) {
      msg = "Cliente reativado com sucesso!";
    } else {
      msg = "Cliente inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_ESCRITA)
  @Operation(summary = "Exclui um cliente e seu arquivo vinculado")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    clienteService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Cliente excluído com sucesso!", null));
  }
}
