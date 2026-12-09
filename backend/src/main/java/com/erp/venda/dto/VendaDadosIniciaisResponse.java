package com.erp.venda.dto;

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
public class VendaDadosIniciaisResponse {

  private List<OpcaoSelectDto> statuses;
  private List<OpcaoSelectDto> formasPagamento;
  private List<FormaPagamentoResponse> formasPagamentoDetalhes;
}
