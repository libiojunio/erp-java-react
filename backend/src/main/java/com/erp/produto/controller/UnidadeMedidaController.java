package com.erp.produto.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.produto.dto.UnidadeMedidaFiltroForm;
import com.erp.produto.dto.UnidadeMedidaRequest;
import com.erp.produto.dto.UnidadeMedidaResponse;
import com.erp.produto.service.UnidadeMedidaService;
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
@RequestMapping("/api/unidades-medida")
@RequiredArgsConstructor
@Tag(name = "Unidades de Medida", description = "Endpoints para gerenciamento de unidades de medida de produtos")
public class UnidadeMedidaController {

  private final UnidadeMedidaService unidadeMedidaService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_LEITURA)
  @Operation(summary = "Lista unidades de medida paginadas com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject UnidadeMedidaFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(unidadeMedidaService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_OPCOES)
  @Operation(summary = "Lista unidades de medida ativas para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(unidadeMedidaService.listarOpcoes()));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_LEITURA)
  @Operation(summary = "Obtém dados iniciais da tela de unidades de medida")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(unidadeMedidaService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_LEITURA)
  @Operation(summary = "Busca os detalhes de uma unidade de medida")
  public ResponseEntity<ApiResponse<UnidadeMedidaResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(unidadeMedidaService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_ESCRITA)
  @Operation(summary = "Cadastra uma nova unidade de medida")
  public ResponseEntity<ApiResponse<UnidadeMedidaResponse>> criar(@Valid @RequestBody UnidadeMedidaRequest request) {
    UnidadeMedidaResponse criada = unidadeMedidaService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Unidade de medida cadastrada com sucesso!", criada));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_ESCRITA)
  @Operation(summary = "Atualiza uma unidade de medida existente")
  public ResponseEntity<ApiResponse<UnidadeMedidaResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody UnidadeMedidaRequest request) {
    UnidadeMedidaResponse atualizada = unidadeMedidaService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Unidade de medida atualizada com sucesso!", atualizada));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_ESCRITA)
  @Operation(summary = "Inativa ou reativa uma unidade de medida")
  public ResponseEntity<ApiResponse<UnidadeMedidaResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    UnidadeMedidaResponse atualizada = unidadeMedidaService.alterarSituacao(id, request.getSituacao());
    String msg = SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))
        ? "Unidade de medida reativada com sucesso!"
        : "Unidade de medida inativada com sucesso!";
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizada));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_UNIDADES_MEDIDA_ESCRITA)
  @Operation(summary = "Exclui uma unidade de medida")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    unidadeMedidaService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Unidade de medida excluída com sucesso!", null));
  }
}
