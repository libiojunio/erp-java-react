package com.erp.venda.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.venda.dto.FormaPagamentoFiltroForm;
import com.erp.venda.dto.FormaPagamentoRequest;
import com.erp.venda.dto.FormaPagamentoResponse;
import com.erp.venda.service.FormaPagamentoService;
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
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/formas-pagamento")
@RequiredArgsConstructor
@Tag(name = "Formas de Pagamento", description = "Endpoints para gerenciamento de formas de pagamento")
public class FormaPagamentoController {

  private final FormaPagamentoService formaPagamentoService;

  @GetMapping
  @Operation(summary = "Lista formas de pagamento paginadas com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject FormaPagamentoFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(formaPagamentoService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/opcoes")
  @Operation(summary = "Lista formas de pagamento ativas para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(formaPagamentoService.listarOpcoes()));
  }

  @GetMapping("/dadosIniciais")
  @Operation(summary = "Obtém dados iniciais da tela de formas de pagamento")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(formaPagamentoService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @Operation(summary = "Busca os detalhes de uma forma de pagamento")
  public ResponseEntity<ApiResponse<FormaPagamentoResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(formaPagamentoService.buscarPorId(id)));
  }

  @PostMapping
  @Operation(summary = "Cadastra uma nova forma de pagamento")
  public ResponseEntity<ApiResponse<FormaPagamentoResponse>> criar(@Valid @RequestBody FormaPagamentoRequest request) {
    FormaPagamentoResponse criada = formaPagamentoService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Forma de pagamento cadastrada com sucesso!", criada));
  }

  @PutMapping("/{id}")
  @Operation(summary = "Atualiza uma forma de pagamento existente")
  public ResponseEntity<ApiResponse<FormaPagamentoResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody FormaPagamentoRequest request) {
    FormaPagamentoResponse atualizada = formaPagamentoService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Forma de pagamento atualizada com sucesso!", atualizada));
  }

  @PatchMapping("/{id}/situacao")
  @Operation(summary = "Inativa ou reativa uma forma de pagamento")
  public ResponseEntity<ApiResponse<FormaPagamentoResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    FormaPagamentoResponse atualizada = formaPagamentoService.alterarSituacao(id, request.getSituacao());
    String msg = SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))
        ? "Forma de pagamento reativada com sucesso!"
        : "Forma de pagamento inativada com sucesso!";
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizada));
  }

  @DeleteMapping("/{id}")
  @Operation(summary = "Exclui uma forma de pagamento")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    formaPagamentoService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Forma de pagamento excluída com sucesso!", null));
  }
}
