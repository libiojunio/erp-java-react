package com.erp.dashboard.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.dashboard.dto.DashboardResumoResponse;
import com.erp.dashboard.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Resumo operacional diário da empresa ativa")
public class DashboardController {

  private final DashboardService dashboardService;

  @GetMapping("/resumo")
  @Operation(summary = "Retorna os indicadores diários (clientes, veículos, vendas e itens de estoque alterados hoje)")
  public ResponseEntity<ApiResponse<DashboardResumoResponse>> obterResumo() {
    return ResponseEntity.ok(ApiResponse.sucesso(dashboardService.obterResumoHoje()));
  }
}
