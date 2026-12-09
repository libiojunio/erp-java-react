package com.erp.cliente.controller;

import com.erp.cliente.dto.ClienteContatoDto;
import com.erp.cliente.service.ClienteContatoService;
import com.erp.comum.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes/{clienteId}/contatos")
@RequiredArgsConstructor
@Tag(name = "Contatos do Cliente", description = "Serviço independente para gerenciamento de contatos adicionais do cliente")
public class ClienteContatoController {

  private final ClienteContatoService contatoService;

  @GetMapping
  @Operation(summary = "Lista os contatos adicionais cadastrados de um cliente")
  public ResponseEntity<ApiResponse<List<ClienteContatoDto>>> listar(@PathVariable Long clienteId) {
    return ResponseEntity.ok(ApiResponse.sucesso(contatoService.listar(clienteId)));
  }

  @PostMapping
  @Operation(summary = "Adiciona um novo contato ao cliente")
  public ResponseEntity<ApiResponse<ClienteContatoDto>> criar(
      @PathVariable Long clienteId,
      @Valid @RequestBody ClienteContatoDto request) {
    ClienteContatoDto criado = contatoService.criar(clienteId, request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Contato adicionado com sucesso!", criado));
  }

  @PutMapping
  @Operation(summary = "Salva/sincroniza a lista de contatos adicionais do cliente")
  public ResponseEntity<ApiResponse<List<ClienteContatoDto>>> salvarLista(
      @PathVariable Long clienteId,
      @Valid @RequestBody List<ClienteContatoDto> request) {
    List<ClienteContatoDto> atualizados = contatoService.substituirTodos(clienteId, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Contatos salvos com sucesso!", atualizados));
  }

  @PutMapping("/{contatoId}")
  @Operation(summary = "Atualiza um contato existente do cliente")
  public ResponseEntity<ApiResponse<ClienteContatoDto>> atualizar(
      @PathVariable Long clienteId,
      @PathVariable Long contatoId,
      @Valid @RequestBody ClienteContatoDto request) {
    ClienteContatoDto atualizado = contatoService.atualizar(clienteId, contatoId, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Contato atualizado com sucesso!", atualizado));
  }

  @DeleteMapping("/{contatoId}")
  @Operation(summary = "Exclui um contato do cliente")
  public ResponseEntity<ApiResponse<Void>> deletar(
      @PathVariable Long clienteId,
      @PathVariable Long contatoId) {
    contatoService.deletar(clienteId, contatoId);
    return ResponseEntity.ok(ApiResponse.sucesso("Contato excluído com sucesso!", null));
  }
}
