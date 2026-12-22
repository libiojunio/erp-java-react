package com.erp.veiculo.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.veiculo.domain.enums.SituacaoVeiculoEnum;
import com.erp.veiculo.dto.AlterarSituacaoVeiculoRequest;
import com.erp.veiculo.dto.VeiculoDadosIniciaisResponse;
import com.erp.veiculo.dto.VeiculoFiltroForm;
import com.erp.veiculo.dto.VeiculoRequest;
import com.erp.veiculo.dto.VeiculoResponse;
import com.erp.veiculo.service.VeiculoService;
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
@RequestMapping("/api/veiculos")
@RequiredArgsConstructor
@Tag(name = "Veículos", description = "Endpoints para gerenciamento do cadastro de veículos")
public class VeiculoController {

  private final VeiculoService veiculoService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_LEITURA)
  @Operation(summary = "Lista veículos da empresa ativa com filtros de pesquisa e paginação")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarVeiculos(
      @ParameterObject VeiculoFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {

    Page<Map<String, Object>> pagina = veiculoService.listarPaginado(filtroForm, pageable);
    return ResponseEntity.ok(ApiResponse.sucesso(pagina));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_LEITURA)
  @Operation(summary = "Obtém dados iniciais e opções de selects da tela de veículos")
  public ResponseEntity<ApiResponse<VeiculoDadosIniciaisResponse>> obterDadosIniciais() {
    VeiculoDadosIniciaisResponse dados = veiculoService.obterDadosIniciais();
    return ResponseEntity.ok(ApiResponse.sucesso(dados));
  }

  @GetMapping("/buscar")
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_CONSULTA)
  @Operation(summary = "Busca veículos ativos por placa com seus clientes vinculados")
  public ResponseEntity<ApiResponse<List<Map<String, Object>>>> buscarPorPlaca(
      @RequestParam(required = false) String termo,
      @RequestParam(required = false, defaultValue = "50") Integer limite) {
    List<Map<String, Object>> veiculos = veiculoService.buscarPorTermo(termo, limite);
    return ResponseEntity.ok(ApiResponse.sucesso(veiculos));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_LEITURA)
  @Operation(summary = "Busca os detalhes completos de um veículo da empresa ativa")
  public ResponseEntity<ApiResponse<VeiculoResponse>> buscarPorId(@PathVariable Long id) {
    VeiculoResponse veiculo = veiculoService.buscarPorId(id);
    return ResponseEntity.ok(ApiResponse.sucesso(veiculo));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_EDICAO)
  @Operation(summary = "Cadastra um novo veículo para a empresa ativa")
  public ResponseEntity<ApiResponse<VeiculoResponse>> criar(@Valid @RequestBody VeiculoRequest request) {
    VeiculoResponse criado = veiculoService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Veículo cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_EDICAO)
  @Operation(summary = "Atualiza os dados de um veículo existente")
  public ResponseEntity<ApiResponse<VeiculoResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody VeiculoRequest request) {
    VeiculoResponse atualizado = veiculoService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Veículo atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_ESCRITA)
  @Operation(summary = "Inativa ou reativa um veículo (exclusão lógica)")
  public ResponseEntity<ApiResponse<VeiculoResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoVeiculoRequest request) {
    VeiculoResponse atualizado = veiculoService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoVeiculoEnum.ATIVO.equals(SituacaoVeiculoEnum.fromValor(request.getSituacao()))) {
      msg = "Veículo reativado com sucesso!";
    } else {
      msg = "Veículo inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_VEICULOS_ESCRITA)
  @Operation(summary = "Exclui permanentemente um veículo")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    veiculoService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Veículo excluído com sucesso!", null));
  }
}
