package com.erp.peca.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.peca.dto.MarcaPecaFiltroForm;
import com.erp.peca.dto.MarcaPecaRequest;
import com.erp.peca.dto.MarcaPecaResponse;
import com.erp.peca.service.MarcaPecaService;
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
@RequestMapping("/api/marcas-peca")
@RequiredArgsConstructor
@Tag(name = "Marcas de Produto", description = "Endpoints para gerenciamento de marcas de produto")
public class MarcaPecaController {

  private final MarcaPecaService marcaPecaService;

  @GetMapping
  @Operation(summary = "Lista marcas de produto paginadas com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject MarcaPecaFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaPecaService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/opcoes")
  @Operation(summary = "Lista todas as marcas de produto ativas para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaPecaService.listarOpcoes()));
  }

  @GetMapping("/dadosIniciais")
  @Operation(summary = "Obtém os dados iniciais da tela de marcas de produto")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaPecaService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @Operation(summary = "Busca os detalhes de uma marca de produto")
  public ResponseEntity<ApiResponse<MarcaPecaResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaPecaService.buscarPorId(id)));
  }

  @PostMapping
  @Operation(summary = "Cadastra uma nova marca de produto")
  public ResponseEntity<ApiResponse<MarcaPecaResponse>> criar(@Valid @RequestBody MarcaPecaRequest request) {
    MarcaPecaResponse criado = marcaPecaService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Marca de produto cadastrada com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @Operation(summary = "Atualiza uma marca de produto existente")
  public ResponseEntity<ApiResponse<MarcaPecaResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody MarcaPecaRequest request) {
    MarcaPecaResponse atualizado = marcaPecaService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Marca de produto atualizada com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @Operation(summary = "Inativa ou reativa uma marca de produto")
  public ResponseEntity<ApiResponse<MarcaPecaResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    MarcaPecaResponse atualizado = marcaPecaService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Marca de produto reativada com sucesso!";
    } else {
      msg = "Marca de produto inativada com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @Operation(summary = "Exclui uma marca de produto")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    marcaPecaService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Marca de produto excluída com sucesso!", null));
  }
}
