package com.erp.veiculo.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tipos-placa")
@Tag(name = "Tipos de Placa", description = "Endpoints auxiliares para listagem dos tipos de placa de veículos")
public class TipoPlacaController {

  @GetMapping
  @Operation(summary = "Lista todos os tipos de placa disponíveis para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listar() {
    List<OpcaoSelectDto> tipos = Arrays.stream(TipoPlacaEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());
    return ResponseEntity.ok(ApiResponse.sucesso(tipos));
  }
}
