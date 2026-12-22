package com.erp.produto.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.produto.dto.AdicionarEstoqueProdutoRequest;
import com.erp.produto.dto.ProdutoDadosIniciaisResponse;
import com.erp.produto.dto.ProdutoFiltroForm;
import com.erp.produto.dto.ProdutoRequest;
import com.erp.produto.dto.ProdutoResponse;
import com.erp.produto.dto.SubtrairEstoqueProdutoRequest;
import com.erp.produto.service.ProdutoEstoqueService;
import com.erp.produto.service.ProdutoService;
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
@RequestMapping("/api/produtos")
@RequiredArgsConstructor
@Tag(name = "Produtos", description = "Endpoints para gerenciamento de produtos, estoque e histórico de custos")
public class ProdutoController {

  private final ProdutoService produtoService;
  private final ProdutoEstoqueService produtoEstoqueService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_LEITURA)
  @Operation(summary = "Lista produtos da empresa ativa com filtros e paginação")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject ProdutoFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(produtoService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_LEITURA)
  @Operation(summary = "Obtém dados iniciais e opções de selects da tela de produtos")
  public ResponseEntity<ApiResponse<ProdutoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(produtoService.obterDadosIniciais()));
  }

  @GetMapping("/buscar")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_CONSULTA)
  @Operation(summary = "Busca produtos ativos por código, nome ou tipo (mínimo 2 caracteres)")
  public ResponseEntity<ApiResponse<List<Map<String, Object>>>> buscarPorTermo(
      @RequestParam(required = false) String termo,
      @RequestParam(required = false, defaultValue = "50") Integer limite) {
    return ResponseEntity.ok(ApiResponse.sucesso(produtoService.buscarPorTermo(termo, limite)));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_LEITURA)
  @Operation(summary = "Busca os detalhes completos de um produto")
  public ResponseEntity<ApiResponse<ProdutoResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(produtoService.buscarPorId(id)));
  }

  @GetMapping("/{id}/movimentacoes")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_LEITURA)
  @Operation(summary = "Lista o histórico de entradas, saídas e custos pagos de um produto")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarMovimentacoes(
      @PathVariable Long id,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(produtoEstoqueService.listarMovimentacoes(id, pageable)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_ESCRITA)
  @Operation(summary = "Cadastra um novo produto na empresa ativa")
  public ResponseEntity<ApiResponse<ProdutoResponse>> criar(@Valid @RequestBody ProdutoRequest request) {
    ProdutoResponse criada = produtoService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Produto cadastrado com sucesso!", criada));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_ESCRITA)
  @Operation(summary = "Atualiza os dados cadastrais de um produto")
  public ResponseEntity<ApiResponse<ProdutoResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody ProdutoRequest request) {
    ProdutoResponse atualizada = produtoService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Produto atualizado com sucesso!", atualizada));
  }

  @PostMapping("/{id}/estoque")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_ESCRITA)
  @Operation(summary = "Adiciona quantidade ao estoque do produto registrando o preço pago no histórico")
  public ResponseEntity<ApiResponse<ProdutoResponse>> adicionarEstoque(
      @PathVariable Long id,
      @Valid @RequestBody AdicionarEstoqueProdutoRequest request) {
    ProdutoResponse atualizada = produtoEstoqueService.adicionarEstoque(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Estoque adicionado com sucesso!", atualizada));
  }

  @PostMapping("/{id}/estoque/subtrair")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_ESCRITA)
  @Operation(summary = "Subtrai quantidade do estoque do produto registrando o motivo no histórico")
  public ResponseEntity<ApiResponse<ProdutoResponse>> subtrairEstoque(
      @PathVariable Long id,
      @Valid @RequestBody SubtrairEstoqueProdutoRequest request) {
    ProdutoResponse atualizada = produtoEstoqueService.subtrairEstoque(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Baixa de estoque registrada com sucesso!", atualizada));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_ESCRITA)
  @Operation(summary = "Inativa ou reativa um produto")
  public ResponseEntity<ApiResponse<ProdutoResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    ProdutoResponse atualizada = produtoService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Produto reativado com sucesso!";
    } else {
      msg = "Produto inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizada));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_PRODUTOS_ESCRITA)
  @Operation(summary = "Exclui um produto")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    produtoService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Produto excluído com sucesso!", null));
  }
}
