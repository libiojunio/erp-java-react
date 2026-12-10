package com.erp.produto.dto;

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
public class ProdutoDadosIniciaisResponse {

  private List<OpcaoSelectDto> situacoes;
  private List<OpcaoSelectDto> unidades;
  private List<OpcaoSelectDto> tiposProduto;
  private List<OpcaoSelectDto> marcasProduto;
  private List<OpcaoSelectDto> motivosBaixa;
}
