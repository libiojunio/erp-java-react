package com.erp.produto.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.produto.dto.MotivoBaixaEstoqueFiltroForm;
import com.erp.produto.dto.MotivoBaixaEstoqueRequest;
import com.erp.produto.dto.MotivoBaixaEstoqueResponse;
import com.erp.produto.service.MotivoBaixaEstoqueService;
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
@RequestMapping("/api/motivos-baixa-estoque")
@RequiredArgsConstructor
@Tag(name = "Motivos de Baixa de Estoque", description = "Endpoints para gerenciamento de motivos de subtração de estoque")
public class MotivoBaixaEstoqueController {

  private final MotivoBaixaEstoqueService motivoService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_LEITURA)
  @Operation(summary = "Lista motivos de baixa paginados com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject MotivoBaixaEstoqueFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    return ResponseEntity.ok(ApiResponse.sucesso(motivoService.listarPaginado(filtroForm, pageable)));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_OPCOES)
  @Operation(summary = "Lista motivos de baixa ativos para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(motivoService.listarOpcoes()));
  }

  @GetMapping("/buscar")
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_OPCOES)
  @Operation(summary = "Pesquisa motivos de baixa ativos por nome")
  public ResponseEntity<ApiResponse<List<Map<String, Object>>>> buscarPorTermo(
      @RequestParam(required = false, defaultValue = "") String termo,
      @RequestParam(required = false, defaultValue = "50") Integer limite) {
    return ResponseEntity.ok(ApiResponse.sucesso(motivoService.buscarPorTermo(termo, limite)));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_LEITURA)
  @Operation(summary = "Obtém dados iniciais da tela de motivos de baixa")
  public ResponseEntity<ApiResponse<CadastroSituacaoDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(motivoService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_LEITURA)
  @Operation(summary = "Busca os detalhes de um motivo de baixa")
  public ResponseEntity<ApiResponse<MotivoBaixaEstoqueResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(motivoService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_ESCRITA)
  @Operation(summary = "Cadastra um novo motivo de baixa")
  public ResponseEntity<ApiResponse<MotivoBaixaEstoqueResponse>> criar(@Valid @RequestBody MotivoBaixaEstoqueRequest request) {
    MotivoBaixaEstoqueResponse criado = motivoService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Motivo de baixa cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_ESCRITA)
  @Operation(summary = "Atualiza um motivo de baixa existente")
  public ResponseEntity<ApiResponse<MotivoBaixaEstoqueResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody MotivoBaixaEstoqueRequest request) {
    MotivoBaixaEstoqueResponse atualizado = motivoService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Motivo de baixa atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_ESCRITA)
  @Operation(summary = "Inativa ou reativa um motivo de baixa")
  public ResponseEntity<ApiResponse<MotivoBaixaEstoqueResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    MotivoBaixaEstoqueResponse atualizado = motivoService.alterarSituacao(id, request.getSituacao());
    String msg = SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))
        ? "Motivo de baixa reativado com sucesso!"
        : "Motivo de baixa inativado com sucesso!";
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_MOTIVOS_BAIXA_ESTOQUE_ESCRITA)
  @Operation(summary = "Exclui um motivo de baixa")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    motivoService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Motivo de baixa excluído com sucesso!", null));
  }
}
