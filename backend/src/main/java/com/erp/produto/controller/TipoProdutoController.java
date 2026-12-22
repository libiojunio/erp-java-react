package com.erp.produto.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.produto.dto.TipoProdutoFiltroForm;
import com.erp.produto.dto.TipoProdutoRequest;
import com.erp.produto.dto.TipoProdutoResponse;
import com.erp.produto.service.TipoProdutoService;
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
@RequestMapping("/api/tipos-produto")
@RequiredArgsConstructor
@Tag(name = "Tipos de Produto", description = "Endpoints para gerenciamento de tipos de produto")
public class TipoProdutoController {

  private final TipoProdutoService tipoProdutoService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_LEITURA)
  @Operation(summary = "Lista tipos de produto paginados com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject TipoProdutoFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoProdutoService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_OPCOES)
  @Operation(summary = "Lista todos os tipos de produto ativos para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoProdutoService.listarOpcoes()));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_LEITURA)
  @Operation(summary = "Obtém os dados iniciais da tela de tipos de produto")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoProdutoService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_LEITURA)
  @Operation(summary = "Busca os detalhes de um tipo de produto")
  public ResponseEntity<ApiResponse<TipoProdutoResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoProdutoService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_ESCRITA)
  @Operation(summary = "Cadastra um novo tipo de produto")
  public ResponseEntity<ApiResponse<TipoProdutoResponse>> criar(@Valid @RequestBody TipoProdutoRequest request) {
    TipoProdutoResponse criado = tipoProdutoService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Tipo de produto cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_ESCRITA)
  @Operation(summary = "Atualiza um tipo de produto existente")
  public ResponseEntity<ApiResponse<TipoProdutoResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody TipoProdutoRequest request) {
    TipoProdutoResponse atualizado = tipoProdutoService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Tipo de produto atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_ESCRITA)
  @Operation(summary = "Inativa ou reativa um tipo de produto")
  public ResponseEntity<ApiResponse<TipoProdutoResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    TipoProdutoResponse atualizado = tipoProdutoService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Tipo de produto reativado com sucesso!";
    } else {
      msg = "Tipo de produto inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_TIPOS_PRODUTO_ESCRITA)
  @Operation(summary = "Exclui um tipo de produto")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    tipoProdutoService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Tipo de produto excluído com sucesso!", null));
  }
}
