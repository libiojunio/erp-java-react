package com.erp.comum.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.service.CidadeService;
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
@RequestMapping("/api/cidades")
@RequiredArgsConstructor
@Tag(name = "Cidades", description = "Endpoints auxiliares para consulta de cidades (todas ou filtradas por UF)")
public class CidadeController {

    private final CidadeService cidadeService;

    @GetMapping
    @Operation(summary = "Lista as cidades pertencentes à(s) UF(s) informada(s) ou todas quando nenhuma UF é informada")
    public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listar(
            @RequestParam(required = false) String uf,
            @RequestParam(required = false) List<String> ufs) {
        List<OpcaoSelectDto> cidades = cidadeService.listarCidades(uf, ufs);
        return ResponseEntity.ok(ApiResponse.sucesso(cidades));
    }
}
