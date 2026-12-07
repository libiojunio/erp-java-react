package com.erp.veiculo.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.veiculo.service.ModeloService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/modelos")
@RequiredArgsConstructor
@Tag(name = "Modelos", description = "Endpoints auxiliares para consulta de modelos de veículos (todos ou filtrados por marca)")
public class ModeloController {

    private final ModeloService modeloService;

    @GetMapping
    @Operation(summary = "Lista os modelos pertencentes à(s) marca(s) informada(s) ou todos quando nenhuma marca for informada")
    public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listar(
            @RequestParam(required = false) Long marcaId,
            @RequestParam(required = false) List<Long> marcaIds) {
        List<OpcaoSelectDto> modelos = modeloService.listarModelos(marcaId, marcaIds);
        return ResponseEntity.ok(ApiResponse.sucesso(modelos));
    }
}
