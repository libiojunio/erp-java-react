package com.erp.peca.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.peca.dto.AdicionarEstoquePecaRequest;
import com.erp.peca.dto.PecaDadosIniciaisResponse;
import com.erp.peca.dto.PecaFiltroForm;
import com.erp.peca.dto.PecaRequest;
import com.erp.peca.dto.PecaResponse;
import com.erp.peca.dto.SubtrairEstoquePecaRequest;
import com.erp.peca.service.PecaEstoqueService;
import com.erp.peca.service.PecaService;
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
@RequestMapping("/api/pecas")
@RequiredArgsConstructor
@Tag(name = "Produtos", description = "Endpoints para gerenciamento de produtos, estoque e histórico de custos")
public class PecaController {

  private final PecaService pecaService;
  private final PecaEstoqueService pecaEstoqueService;

  @GetMapping
  @Operation(summary = "Lista produtos da empresa ativa com filtros e paginação")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject PecaFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(pecaService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/dadosIniciais")
  @Operation(summary = "Obtém dados iniciais e opções de selects da tela de produtos")
  public ResponseEntity<ApiResponse<PecaDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(pecaService.obterDadosIniciais()));
  }

  @GetMapping("/buscar")
  @Operation(summary = "Busca produtos ativos por código, nome ou tipo (mínimo 2 caracteres)")
  public ResponseEntity<ApiResponse<List<Map<String, Object>>>> buscarPorTermo(
      @RequestParam(required = false) String termo,
      @RequestParam(required = false, defaultValue = "50") Integer limite) {
    return ResponseEntity.ok(ApiResponse.sucesso(pecaService.buscarPorTermo(termo, limite)));
  }

  @GetMapping("/{id}")
  @Operation(summary = "Busca os detalhes completos de um produto")
  public ResponseEntity<ApiResponse<PecaResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(pecaService.buscarPorId(id)));
  }

  @GetMapping("/{id}/movimentacoes")
  @Operation(summary = "Lista o histórico de entradas, saídas e custos pagos de um produto")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarMovimentacoes(
      @PathVariable Long id,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(pecaEstoqueService.listarMovimentacoes(id, pageable)));
  }

  @PostMapping
  @Operation(summary = "Cadastra um novo produto na empresa ativa")
  public ResponseEntity<ApiResponse<PecaResponse>> criar(@Valid @RequestBody PecaRequest request) {
    PecaResponse criada = pecaService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Produto cadastrado com sucesso!", criada));
  }

  @PutMapping("/{id}")
  @Operation(summary = "Atualiza os dados cadastrais de um produto")
  public ResponseEntity<ApiResponse<PecaResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody PecaRequest request) {
    PecaResponse atualizada = pecaService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Produto atualizado com sucesso!", atualizada));
  }

  @PostMapping("/{id}/estoque")
  @Operation(summary = "Adiciona quantidade ao estoque do produto registrando o preço pago no histórico")
  public ResponseEntity<ApiResponse<PecaResponse>> adicionarEstoque(
      @PathVariable Long id,
      @Valid @RequestBody AdicionarEstoquePecaRequest request) {
    PecaResponse atualizada = pecaEstoqueService.adicionarEstoque(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Estoque adicionado com sucesso!", atualizada));
  }

  @PostMapping("/{id}/estoque/subtrair")
  @Operation(summary = "Subtrai quantidade do estoque do produto registrando o motivo no histórico")
  public ResponseEntity<ApiResponse<PecaResponse>> subtrairEstoque(
      @PathVariable Long id,
      @Valid @RequestBody SubtrairEstoquePecaRequest request) {
    PecaResponse atualizada = pecaEstoqueService.subtrairEstoque(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Baixa de estoque registrada com sucesso!", atualizada));
  }

  @PatchMapping("/{id}/situacao")
  @Operation(summary = "Inativa ou reativa um produto")
  public ResponseEntity<ApiResponse<PecaResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    PecaResponse atualizada = pecaService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Produto reativado com sucesso!";
    } else {
      msg = "Produto inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizada));
  }

  @DeleteMapping("/{id}")
  @Operation(summary = "Exclui um produto")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    pecaService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Produto excluído com sucesso!", null));
  }
}
