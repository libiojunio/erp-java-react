package com.erp.venda.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.venda.dto.VendaDadosIniciaisResponse;
import com.erp.venda.dto.VendaFiltroForm;
import com.erp.venda.dto.VendaRequest;
import com.erp.venda.dto.VendaResponse;
import com.erp.venda.service.VendaService;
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
@RequestMapping("/api/vendas")
@RequiredArgsConstructor
@Tag(name = "Vendas", description = "Endpoints para gerenciamento de vendas de produtos vinculadas a veículos e clientes")
public class VendaController {

  private final VendaService vendaService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_LEITURA)
  @Operation(summary = "Lista vendas da empresa ativa com filtros e paginação")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject VendaFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(vendaService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_DADOS_INICIAIS)
  @Operation(summary = "Obtém dados iniciais e opções de selects da tela de vendas")
  public ResponseEntity<ApiResponse<VendaDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(vendaService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_LEITURA)
  @Operation(summary = "Busca os detalhes completos de uma venda com seus itens")
  public ResponseEntity<ApiResponse<VendaResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(vendaService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_ESCRITA)
  @Operation(summary = "Cadastra uma nova venda (orçamento ou já finalizada)")
  public ResponseEntity<ApiResponse<VendaResponse>> criar(@Valid @RequestBody VendaRequest request) {
    VendaResponse criada = vendaService.criar(request);
    String msg = "Orçamento salvo com sucesso!";
    if (Boolean.TRUE.equals(request.getFinalizar())) {
      msg = "Venda finalizada com sucesso!";
    }
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso(msg, criada));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_ESCRITA)
  @Operation(summary = "Atualiza uma venda em orçamento")
  public ResponseEntity<ApiResponse<VendaResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody VendaRequest request) {
    VendaResponse atualizada = vendaService.atualizar(id, request);
    String msg = "Venda atualizada com sucesso!";
    if (Boolean.TRUE.equals(request.getFinalizar())) {
      msg = "Venda finalizada com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizada));
  }

  @PostMapping("/{id}/finalizar")
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_ESCRITA)
  @Operation(summary = "Finaliza uma venda em orçamento realizando a baixa automática do estoque")
  public ResponseEntity<ApiResponse<VendaResponse>> finalizar(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso("Venda finalizada com sucesso!", vendaService.finalizar(id)));
  }

  @PostMapping("/{id}/cancelar")
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_ESCRITA)
  @Operation(summary = "Cancela uma venda (se finalizada, estorna automaticamente o estoque)")
  public ResponseEntity<ApiResponse<VendaResponse>> cancelar(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso("Venda cancelada com sucesso!", vendaService.cancelar(id)));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_VENDAS_ESCRITA)
  @Operation(summary = "Exclui uma venda que não esteja finalizada")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    vendaService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Venda excluída com sucesso!", null));
  }
}
