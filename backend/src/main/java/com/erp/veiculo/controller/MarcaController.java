package com.erp.veiculo.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.veiculo.dto.MarcaFiltroForm;
import com.erp.veiculo.dto.MarcaRequest;
import com.erp.veiculo.dto.MarcaResponse;
import com.erp.veiculo.service.MarcaService;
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
@RequestMapping("/api/marcas")
@RequiredArgsConstructor
@Tag(name = "Marcas", description = "Endpoints para gerenciamento e consulta de marcas de veículos")
public class MarcaController {

  private final MarcaService marcaService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_LEITURA)
  @Operation(summary = "Lista marcas paginadas com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject MarcaFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    Page<Map<String, Object>> pagina = marcaService.listarPaginado(filtroForm, pageable);
    return ResponseEntity.ok(ApiResponse.sucesso(pagina));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_OPCOES)
  @Operation(summary = "Lista todas as marcas ativas para campos de seleção")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    List<OpcaoSelectDto> marcas = marcaService.listarMarcas();
    return ResponseEntity.ok(ApiResponse.sucesso(marcas));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_LEITURA)
  @Operation(summary = "Obtém os dados iniciais da tela de marcas")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_LEITURA)
  @Operation(summary = "Busca os detalhes de uma marca")
  public ResponseEntity<ApiResponse<MarcaResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(marcaService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_ESCRITA)
  @Operation(summary = "Cadastra uma nova marca")
  public ResponseEntity<ApiResponse<MarcaResponse>> criar(@Valid @RequestBody MarcaRequest request) {
    MarcaResponse criada = marcaService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Marca cadastrada com sucesso!", criada));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_ESCRITA)
  @Operation(summary = "Atualiza uma marca existente")
  public ResponseEntity<ApiResponse<MarcaResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody MarcaRequest request) {
    MarcaResponse atualizada = marcaService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Marca atualizada com sucesso!", atualizada));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_ESCRITA)
  @Operation(summary = "Inativa ou reativa uma marca")
  public ResponseEntity<ApiResponse<MarcaResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    MarcaResponse atualizada = marcaService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Marca reativada com sucesso!";
    } else {
      msg = "Marca inativada com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizada));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MARCAS_ESCRITA)
  @Operation(summary = "Exclui uma marca")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    marcaService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Marca excluída com sucesso!", null));
  }
}
