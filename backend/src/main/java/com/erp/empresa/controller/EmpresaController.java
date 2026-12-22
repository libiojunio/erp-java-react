package com.erp.empresa.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.dto.AlterarSituacaoRequest;
import com.erp.empresa.dto.EmpresaDadosIniciaisResponse;
import com.erp.empresa.dto.EmpresaFiltroForm;
import com.erp.empresa.dto.EmpresaRequest;
import com.erp.empresa.dto.EmpresaResponse;
import com.erp.empresa.service.EmpresaService;
import com.erp.seguranca.constants.PermissoesConstantes;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/empresas")
@RequiredArgsConstructor
@Tag(name = "Empresas", description = "Endpoints para gerenciamento do cadastro de empresas")
public class EmpresaController {

  private final EmpresaService empresaService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_EMPRESAS_LEITURA)
  @Operation(summary = "Lista todas as empresas cadastradas com suporte a formulário de busca e paginação")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listar(@ParameterObject EmpresaFiltroForm filtroForm) {
    Page<Map<String, Object>> pageResult = empresaService.listar(filtroForm);
    return ResponseEntity.ok(ApiResponse.sucesso(pageResult));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_EMPRESAS_LEITURA)
  @Operation(summary = "Obtém os dados iniciais e opções para campos select da tela de empresas")
  public ResponseEntity<ApiResponse<EmpresaDadosIniciaisResponse>> obterDadosIniciais() {
    EmpresaDadosIniciaisResponse dadosIniciais = empresaService.obterDadosIniciais();
    return ResponseEntity.ok(ApiResponse.sucesso(dadosIniciais));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_EMPRESAS_LEITURA)
  @Operation(summary = "Busca detalhes de uma empresa específica por ID")
  public ResponseEntity<ApiResponse<EmpresaResponse>> buscarPorId(@PathVariable Long id) {
    EmpresaResponse response = empresaService.buscarPorId(id);
    return ResponseEntity.ok(ApiResponse.sucesso(response));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_EMPRESAS_ESCRITA)
  @Operation(summary = "Cadastra uma nova empresa no sistema")
  public ResponseEntity<ApiResponse<EmpresaResponse>> criar(@Valid @RequestBody EmpresaRequest request) {
    EmpresaResponse response = empresaService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Empresa cadastrada com sucesso", response));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_EMPRESAS_ESCRITA)
  @Operation(summary = "Atualiza os dados de uma empresa existente")
  public ResponseEntity<ApiResponse<EmpresaResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody EmpresaRequest request
  ) {
    EmpresaResponse response = empresaService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Empresa atualizada com sucesso", response));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_EMPRESAS_ESCRITA)
  @Operation(summary = "Inativa ou ativa uma empresa (exclusão lógica sem deleção física)")
  public ResponseEntity<ApiResponse<EmpresaResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRequest request
  ) {
    EmpresaResponse response = empresaService.alterarSituacao(id, request.getSituacao());
    String mensagem;
    if (SituacaoEmpresaEnum.ATIVO.equals(SituacaoEmpresaEnum.fromValor(request.getSituacao()))) {
      mensagem = "Empresa reativada com sucesso";
    } else {
      mensagem = "Empresa inativada com sucesso";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(mensagem, response));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_EMPRESAS_ESCRITA)
  @Operation(summary = "Exclui uma empresa e seu arquivo vinculado")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    empresaService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Empresa excluída com sucesso", null));
  }
}
