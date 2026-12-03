package com.erp.comum.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.service.UfService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ufs")
@RequiredArgsConstructor
@Tag(name = "UFs", description = "Endpoints auxiliares para consulta de Unidades Federativas (UFs)")
public class UfController {

    private final UfService ufService;

    @GetMapping
    @Operation(summary = "Lista todas as unidades federativas (UFs) para campos de seleção")
    public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listar() {
        List<OpcaoSelectDto> ufs = ufService.listarUfs();
        return ResponseEntity.ok(ApiResponse.sucesso(ufs));
    }
}
