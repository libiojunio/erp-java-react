package com.erp.peca.dto;

import com.erp.comum.dto.OpcaoSelectDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PecaDadosIniciaisResponse {

  private List<OpcaoSelectDto> situacoes;
  private List<OpcaoSelectDto> unidades;
  private List<OpcaoSelectDto> tiposPeca;
  private List<OpcaoSelectDto> marcasPeca;
  private List<OpcaoSelectDto> motivosBaixa;
}
