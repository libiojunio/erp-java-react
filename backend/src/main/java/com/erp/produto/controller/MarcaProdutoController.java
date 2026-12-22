package com.erp.produto.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.produto.dto.MarcaProdutoFiltroForm;
import com.erp.produto.dto.MarcaProdutoRequest;
import com.erp.produto.dto.MarcaProdutoResponse;
import com.erp.produto.service.MarcaProdutoService;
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
@RequestMapping("/api/marcas-produto")
@RequiredArgsConstructor
@Tag(name = "Marcas de Produto", description = "Endpoints para gerenciamento de marcas de produto")
public class MarcaProdutoController {

  private final MarcaProdutoService marcaProdutoService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_LEITURA)
  @Operation(summary = "Lista marcas de produto paginadas com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject MarcaProdutoFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaProdutoService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_OPCOES)
  @Operation(summary = "Lista todas as marcas de produto ativas para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaProdutoService.listarOpcoes()));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_LEITURA)
  @Operation(summary = "Obtém os dados iniciais da tela de marcas de produto")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaProdutoService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_LEITURA)
  @Operation(summary = "Busca os detalhes de uma marca de produto")
  public ResponseEntity<ApiResponse<MarcaProdutoResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaProdutoService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_ESCRITA)
  @Operation(summary = "Cadastra uma nova marca de produto")
  public ResponseEntity<ApiResponse<MarcaProdutoResponse>> criar(@Valid @RequestBody MarcaProdutoRequest request) {
    MarcaProdutoResponse criado = marcaProdutoService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Marca de produto cadastrada com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_ESCRITA)
  @Operation(summary = "Atualiza uma marca de produto existente")
  public ResponseEntity<ApiResponse<MarcaProdutoResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody MarcaProdutoRequest request) {
    MarcaProdutoResponse atualizado = marcaProdutoService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Marca de produto atualizada com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_ESCRITA)
  @Operation(summary = "Inativa ou reativa uma marca de produto")
  public ResponseEntity<ApiResponse<MarcaProdutoResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    MarcaProdutoResponse atualizado = marcaProdutoService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Marca de produto reativada com sucesso!";
    } else {
      msg = "Marca de produto inativada com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_PRODUTO_ESCRITA)
  @Operation(summary = "Exclui uma marca de produto")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    marcaProdutoService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Marca de produto excluída com sucesso!", null));
  }
}
