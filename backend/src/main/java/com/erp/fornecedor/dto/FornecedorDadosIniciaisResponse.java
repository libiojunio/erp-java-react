package com.erp.fornecedor.dto;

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
public class FornecedorDadosIniciaisResponse {

  private List<OpcaoSelectDto> tiposPessoa;
  private List<OpcaoSelectDto> situacoes;
}
