package com.erp.comum.controller;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.ApiResponse;
import com.erp.comum.dto.OpcaoSelectDto;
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
@RequestMapping("/api/situacoes")
@Tag(name = "Situações", description = "Endpoints auxiliares para listagem das situações (Ativo / Inativo)")
public class SituacaoController {

  @GetMapping
  @Operation(summary = "Lista as situações cadastrais padrão (Ativo / Inativo) para campos select")
  public ResponseEntity<ApiResponse<List<OpcaoSelectDto>>> listar() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoRegistroEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());
    return ResponseEntity.ok(ApiResponse.sucesso(situacoes));
  }
}
