package com.erp.veiculo.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.veiculo.dto.CorFiltroForm;
import com.erp.veiculo.dto.CorRequest;
import com.erp.veiculo.dto.CorResponse;
import com.erp.veiculo.service.CorService;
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
@RequestMapping("/api/cores")
@RequiredArgsConstructor
@Tag(name = "Cores", description = "Endpoints para gerenciamento e consulta de cores de veículos")
public class CorController {

  private final CorService corService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_LEITURA)
  @Operation(summary = "Lista cores paginadas com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject CorFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    Page<Map<String, Object>> pagina = corService.listarPaginado(filtroForm, pageable);
    return ResponseEntity.ok(ApiResponse.sucesso(pagina));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_OPCOES)
  @Operation(summary = "Lista todas as cores ativas para campos de seleção")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    List<OpcaoSelectDto> cores = corService.listarCores();
    return ResponseEntity.ok(ApiResponse.sucesso(cores));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_LEITURA)
  @Operation(summary = "Obtém os dados iniciais da tela de cores")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(corService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_LEITURA)
  @Operation(summary = "Busca os detalhes de uma cor")
  public ResponseEntity<ApiResponse<CorResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(corService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_ESCRITA)
  @Operation(summary = "Cadastra uma nova cor")
  public ResponseEntity<ApiResponse<CorResponse>> criar(@Valid @RequestBody CorRequest request) {
    CorResponse criada = corService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Cor cadastrada com sucesso!", criada));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_ESCRITA)
  @Operation(summary = "Atualiza uma cor existente")
  public ResponseEntity<ApiResponse<CorResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody CorRequest request) {
    CorResponse atualizada = corService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Cor atualizada com sucesso!", atualizada));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_ESCRITA)
  @Operation(summary = "Inativa ou reativa uma cor")
  public ResponseEntity<ApiResponse<CorResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    CorResponse atualizada = corService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Cor reativada com sucesso!";
    } else {
      msg = "Cor inativada com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizada));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_CORES_ESCRITA)
  @Operation(summary = "Exclui uma cor")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    corService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Cor excluída com sucesso!", null));
  }
}
