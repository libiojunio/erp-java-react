package com.erp.veiculo.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.veiculo.dto.ModeloFiltroForm;
import com.erp.veiculo.dto.ModeloRequest;
import com.erp.veiculo.dto.ModeloResponse;
import com.erp.veiculo.service.ModeloService;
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
@RequestMapping("/api/modelos")
@RequiredArgsConstructor
@Tag(name = "Modelos", description = "Endpoints para gerenciamento e consulta de modelos de veículos")
public class ModeloController {

  private final ModeloService modeloService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_LEITURA)
  @Operation(summary = "Lista modelos paginados com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject ModeloFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    Page<Map<String, Object>> pagina = modeloService.listarPaginado(filtroForm, pageable);
    return ResponseEntity.ok(ApiResponse.sucesso(pagina));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_OPCOES)
  @Operation(summary = "Lista os modelos pertencentes à(s) marca(s) informada(s) ou todos quando nenhuma marca for informada")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes(
      @RequestParam(required = false) Long marcaId,
      @RequestParam(required = false) List<Long> marcaIds) {
    List<OpcaoSelectDto> modelos = modeloService.listarModelos(marcaId, marcaIds);
    return ResponseEntity.ok(ApiResponse.sucesso(modelos));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_LEITURA)
  @Operation(summary = "Obtém os dados iniciais da tela de modelos")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(modeloService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_LEITURA)
  @Operation(summary = "Busca os detalhes de um modelo")
  public ResponseEntity<ApiResponse<ModeloResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(modeloService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_ESCRITA)
  @Operation(summary = "Cadastra um novo modelo")
  public ResponseEntity<ApiResponse<ModeloResponse>> criar(@Valid @RequestBody ModeloRequest request) {
    ModeloResponse criado = modeloService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Modelo cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_ESCRITA)
  @Operation(summary = "Atualiza um modelo existente")
  public ResponseEntity<ApiResponse<ModeloResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody ModeloRequest request) {
    ModeloResponse atualizado = modeloService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Modelo atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_ESCRITA)
  @Operation(summary = "Inativa ou reativa um modelo")
  public ResponseEntity<ApiResponse<ModeloResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    ModeloResponse atualizado = modeloService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Modelo reativado com sucesso!";
    } else {
      msg = "Modelo inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MODELOS_ESCRITA)
  @Operation(summary = "Exclui um modelo")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    modeloService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Modelo excluído com sucesso!", null));
  }
}
