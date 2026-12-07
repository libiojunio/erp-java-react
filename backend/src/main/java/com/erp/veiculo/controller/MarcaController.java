package com.erp.veiculo.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.veiculo.service.MarcaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/marcas")
@RequiredArgsConstructor
@Tag(name = "Marcas", description = "Endpoints auxiliares para consulta de marcas de veículos")
public class MarcaController {

    private final MarcaService marcaService;

    @GetMapping
    @Operation(summary = "Lista todas as marcas ativas para campos de seleção")
    public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listar() {
        List<OpcaoSelectDto> marcas = marcaService.listarMarcas();
        return ResponseEntity.ok(ApiResponse.sucesso(marcas));
    }
}
