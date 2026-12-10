package com.erp.comum.dto;

import com.erp.comum.util.ServiceUtils;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CadastroSituacaoDadosIniciaisResponse {

  private List<OpcaoSelectDto> situacoes;

  public static CadastroSituacaoDadosIniciaisResponse comSituacoesPadrao() {
    return CadastroSituacaoDadosIniciaisResponse.builder()
        .situacoes(ServiceUtils.listarOpcoesSituacaoRegistro())
        .build();
  }
}
