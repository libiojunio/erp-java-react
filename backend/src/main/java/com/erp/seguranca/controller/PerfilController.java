package com.erp.seguranca.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.AlterarSituacaoRegistroRequest;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.dto.PerfilDadosIniciaisResponse;
import com.erp.seguranca.dto.PerfilFiltroForm;
import com.erp.seguranca.dto.PerfilRequest;
import com.erp.seguranca.dto.PerfilResponse;
import com.erp.seguranca.service.PerfilService;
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
@RequestMapping("/api/perfis")
@RequiredArgsConstructor
@Tag(name = "Perfis", description = "Endpoints para gerenciamento de perfis de acesso e permissões")
public class PerfilController {

  private final PerfilService perfilService;

  @GetMapping
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_LEITURA)
  @Operation(summary = "Lista perfis paginados com filtros")
  public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> listarPaginado(
      @ParameterObject PerfilFiltroForm filtroForm,
      @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
    Page<Map<String, Object>> pagina = perfilService.listarPaginado(filtroForm, pageable);
    return ResponseEntity.ok(ApiResponse.sucesso(pagina));
  }

  @GetMapping("/opcoes")
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_OPCOES)
  @Operation(summary = "Lista perfis ativos para campos de seleção")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listarOpcoes() {
    return ResponseEntity.ok(ApiResponse.sucesso(perfilService.listarOpcoes()));
  }

  @GetMapping("/dadosIniciais")
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_LEITURA)
  @Operation(summary = "Obtém os dados iniciais da tela de perfis (situações, catálogo de permissões e usuários)")
  public ResponseEntity<ApiResponse<PerfilDadosIniciaisResponse>> obterDadosIniciais() {
    return ResponseEntity.ok(ApiResponse.sucesso(perfilService.obterDadosIniciais()));
  }

  @GetMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_LEITURA)
  @Operation(summary = "Busca os detalhes de um perfil por ID")
  public ResponseEntity<ApiResponse<PerfilResponse>> buscarPorId(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.sucesso(perfilService.buscarPorId(id)));
  }

  @PostMapping
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_ESCRITA)
  @Operation(summary = "Cadastra um novo perfil de acesso")
  public ResponseEntity<ApiResponse<PerfilResponse>> criar(@Valid @RequestBody PerfilRequest request) {
    PerfilResponse criado = perfilService.criar(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.sucesso("Perfil cadastrado com sucesso!", criado));
  }

  @PutMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_ESCRITA)
  @Operation(summary = "Atualiza um perfil de acesso existente")
  public ResponseEntity<ApiResponse<PerfilResponse>> atualizar(
      @PathVariable Long id,
      @Valid @RequestBody PerfilRequest request) {
    PerfilResponse atualizado = perfilService.atualizar(id, request);
    return ResponseEntity.ok(ApiResponse.sucesso("Perfil atualizado com sucesso!", atualizado));
  }

  @PatchMapping("/{id}/situacao")
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_ESCRITA)
  @Operation(summary = "Inativa ou reativa um perfil")
  public ResponseEntity<ApiResponse<PerfilResponse>> alterarSituacao(
      @PathVariable Long id,
      @Valid @RequestBody AlterarSituacaoRegistroRequest request) {
    PerfilResponse atualizado = perfilService.alterarSituacao(id, request.getSituacao());
    String msg;
    if (SituacaoRegistroEnum.ATIVO.equals(SituacaoRegistroEnum.fromValor(request.getSituacao()))) {
      msg = "Perfil reativado com sucesso!";
    } else {
      msg = "Perfil inativado com sucesso!";
    }
    return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(PermissoesConstantes.AUTH_PERFIS_ESCRITA)
  @Operation(summary = "Exclui permanentemente um perfil sem usuários vinculados")
  public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
    perfilService.deletar(id);
    return ResponseEntity.ok(ApiResponse.sucesso("Perfil excluído com sucesso!", null));
  }
}
