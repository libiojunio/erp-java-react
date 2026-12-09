package com.erp.peca.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.peca.dto.TipoPecaFiltroForm;
import com.erp.peca.dto.TipoPecaRequest;
import com.erp.peca.dto.TipoPecaResponse;
import com.erp.peca.service.TipoPecaService;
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
@RequestMapping("/api/tipos-peca")
@RequiredArgsConstructor
@Tag(name = "Tipos de Produto", description = "Endpoints para gerenciamento de tipos de produto")
public class TipoPecaController {

  private final TipoPecaService tipoPecaService;

  @GetMapping
  @Operation(summary = "Lista tipos de produto paginados com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject TipoPecaFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoPecaService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/opcoes")
  @Operation(summary = "Lista todos os tipos de produto ativos para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoPecaService.listarOpcoes()));
  }

  @GetMapping("/dadosIniciais")
  @Operation(summary = "Obtém os dados iniciais da tela de tipos de produto")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoPecaService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @Operation(summary = "Busca os detalhes de um tipo de produto")
  public ResponseEntity<ApiResponse<TipoPecaResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(tipoPecaService.buscarPorId(id)));
  }

  @PostMapping
  @Operation(summary = "Cadastra um novo tipo de produto")
  public ResponseEntity<ApiResponse<TipoPecaResponse>> criar(@Valid @RequestBody TipoPecaRequest request) {
    TipoPecaResponse criado = tipoPecaService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Tipo de produto cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @Operation(summary = "Atualiza um tipo de produto existente")
  public ResponseEntity<ApiResponse<TipoPecaResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody TipoPecaRequest request) {
    TipoPecaResponse atualizado = tipoPecaService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Tipo de produto atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @Operation(summary = "Inativa ou reativa um tipo de produto")
  public ResponseEntity<ApiResponse<TipoPecaResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    TipoPecaResponse atualizado = tipoPecaService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Tipo de produto reativado com sucesso!";
    } else {
      msg = "Tipo de produto inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @Operation(summary = "Exclui um tipo de produto")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    tipoPecaService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Tipo de produto excluído com sucesso!", null));
  }
}
