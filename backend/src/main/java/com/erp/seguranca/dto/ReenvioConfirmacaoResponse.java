package com.erp.seguranca.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReenvioConfirmacaoResponse {

  private int reenviosRealizados;
  private int limiteReenvios;
  private int reenviosRestantes;
}
