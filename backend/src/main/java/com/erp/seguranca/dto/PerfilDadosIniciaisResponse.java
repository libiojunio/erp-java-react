package com.erp.seguranca.dto;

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
public class PerfilDadosIniciaisResponse {

  private List<OpcaoSelectDto> situacoes;
  private List<PermissaoCatalogoDto> permissoesCatalogo;
  private List<OpcaoSelectDto> usuarios;
}
