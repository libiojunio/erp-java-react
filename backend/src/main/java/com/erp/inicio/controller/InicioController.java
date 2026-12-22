package com.erp.inicio.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.inicio.dto.InicioResumoResponse;
import com.erp.inicio.service.InicioService;
import com.erp.seguranca.constants.PermissoesConstantes;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/inicio")
@RequiredArgsConstructor
@Tag(name = "Inicio", description = "Resumo operacional diário da empresa ativa")
public class InicioController {

  private final InicioService inicioService;

  @GetMapping("/resumo")
  @PreAuthorize(PermissoesConstantes.AUTH_INICIO_LEITURA)
  @Operation(summary = "Retorna os indicadores diários (clientes, veículos, vendas e itens de estoque alterados hoje)")
  public ResponseEntity<ApiResponse<InicioResumoResponse>> obterResumo() {
    return ResponseEntity.ok(ApiResponse.sucesso(inicioService.obterResumoHoje()));
  }
}
