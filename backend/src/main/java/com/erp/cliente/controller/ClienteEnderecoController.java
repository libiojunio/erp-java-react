package com.erp.cliente.controller;

import com.erp.cliente.dto.ClienteEnderecoDto;
import com.erp.cliente.service.ClienteEnderecoService;
import com.erp.comum.dto.ApiResponse;
import com.erp.seguranca.constants.PermissoesConstantes;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes/{clienteId}/enderecos")
@RequiredArgsConstructor
@Tag(name = "Endereços do Cliente", description = "Serviço independente para gerenciamento de endereços do cliente")
public class ClienteEnderecoController {

  private final ClienteEnderecoService enderecoService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_LEITURA)
  @Operation(summary = "Lista os endereços cadastrados de um cliente")
  public ResponseEntity<ApiResponse<List<ClienteEnderecoDto>>> listar(@PathVariable Long clienteId) {
    return ResponseEntity.ok(ApiResponse.sucesso(enderecoService.listar(clienteId)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_EDICAO)
  @Operation(summary = "Adiciona um novo endereço ao cliente")
  public ResponseEntity<ApiResponse<ClienteEnderecoDto>> criar(
      @PathVariable Long clienteId,
      @Valid @RequestBody ClienteEnderecoDto request) {
    ClienteEnderecoDto criado = enderecoService.criar(clienteId, request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Endereço adicionado com sucesso!", criado));
  }

  @PutMapping
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_EDICAO)
  @Operation(summary = "Salva/sincroniza a lista de endereços do cliente")
  public ResponseEntity<ApiResponse<List<ClienteEnderecoDto>>> salvarLista(
      @PathVariable Long clienteId,
      @Valid @RequestBody List<ClienteEnderecoDto> request) {
    List<ClienteEnderecoDto> atualizados = enderecoService.substituirTodos(clienteId, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Endereços salvos com sucesso!", atualizados));
  }

  @PutMapping("/{enderecoId}")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_EDICAO)
  @Operation(summary = "Atualiza um endereço existente do cliente")
  public ResponseEntity<ApiResponse<ClienteEnderecoDto>> atualizar(
      @PathVariable Long clienteId,
      @PathVariable Long enderecoId,
      @Valid @RequestBody ClienteEnderecoDto request) {
    ClienteEnderecoDto atualizado = enderecoService.atualizar(clienteId, enderecoId, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Endereço atualizado com sucesso!", atualizado));
  }

  @DeleteMapping("/{enderecoId}")
  @PreAuthorize(PermissoesConstantes.AUTH_CLIENTES_EDICAO)
  @Operation(summary = "Exclui um endereço do cliente")
  public ResponseEntity<ApiResponse<Void>> deletar(
      @PathVariable Long clienteId,
      @PathVariable Long enderecoId) {
    enderecoService.deletar(clienteId, enderecoId);
    return ResponseEntity.ok(ApiResponse.sucesso("Endereço excluído com sucesso!", null));
  }
}
