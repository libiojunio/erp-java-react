package com.erp.fornecedor.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.fornecedor.dto.FornecedorDadosIniciaisResponse;
import com.erp.fornecedor.dto.FornecedorFiltroForm;
import com.erp.fornecedor.dto.FornecedorRequest;
import com.erp.fornecedor.dto.FornecedorResponse;
import com.erp.fornecedor.service.FornecedorService;
import com.erp.seguranca.constants.PermissoesConstantes;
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

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fornecedores")
@RequiredArgsConstructor
@Tag(name = "Fornecedores", description = "Endpoints para gerenciamento de fornecedores da empresa ativa")
public class FornecedorController {

  private final FornecedorService fornecedorService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_LEITURA)
  @Operation(summary = "Lista fornecedores paginados com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject FornecedorFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(fornecedorService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_LEITURA)
  @Operation(summary = "Obtém dados iniciais e opções da tela de fornecedores")
  public ResponseEntity<ApiResponse<FornecedorDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(fornecedorService.obterDadosIniciais()));
  }

  @GetMapping("/buscar")
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_CONSULTA)
  @Operation(summary = "Busca fornecedores ativos por nome, fantasia ou documento")
  public ResponseEntity<ApiResponse<List<Map<String, Object>>>> buscarPorTermo(
      @RequestParam(required = false) String termo,
      @RequestParam(required = false, defaultValue = "50") Integer limite) {
    return ResponseEntity.ok(ApiResponse.sucesso(fornecedorService.buscarPorTermo(termo, limite)));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_LEITURA)
  @Operation(summary = "Busca detalhes de um fornecedor")
  public ResponseEntity<ApiResponse<FornecedorResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(fornecedorService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_ESCRITA)
  @Operation(summary = "Cadastra um novo fornecedor")
  public ResponseEntity<ApiResponse<FornecedorResponse>> criar(@Valid @RequestBody FornecedorRequest request) {
    FornecedorResponse criado = fornecedorService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Fornecedor cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_ESCRITA)
  @Operation(summary = "Atualiza um fornecedor existente")
  public ResponseEntity<ApiResponse<FornecedorResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody FornecedorRequest request) {
    FornecedorResponse atualizado = fornecedorService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Fornecedor atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_ESCRITA)
  @Operation(summary = "Inativa ou reativa um fornecedor")
  public ResponseEntity<ApiResponse<FornecedorResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    FornecedorResponse atualizado = fornecedorService.alterarSituacao(id, request.getSituacao());
    String msg = SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))
        ? "Fornecedor reativado com sucesso!"
        : "Fornecedor inativado com sucesso!";
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_FORNECEDORES_ESCRITA)
  @Operation(summary = "Exclui um fornecedor")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    fornecedorService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Fornecedor excluído com sucesso!", null));
  }
}
