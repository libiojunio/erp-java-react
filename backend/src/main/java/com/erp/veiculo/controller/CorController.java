package com.erp.veiculo.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.veiculo.service.CorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/cores")
@RequiredArgsConstructor
@Tag(name = "Cores", description = "Endpoints auxiliares para consulta de cores de veículos")
public class CorController {

    private final CorService corService;

    @GetMapping
    @Operation(summary = "Lista todas as cores ativas para campos de seleção")
    public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listar() {
        List<OpcaoSelectDto> cores = corService.listarCores();
        return ResponseEntity.ok(ApiResponse.sucesso(cores));
    }
}
