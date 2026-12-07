package com.erp.veiculo.dto;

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
public class VeiculoDadosIniciaisResponse {

    private List<OpcaoSelectDto> situacoes;
    private List<OpcaoSelectDto> tiposPlaca;
}
