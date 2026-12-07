package com.erp.cliente.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlterarSituacaoClienteRequest {

    @NotBlank(message = "A situação é obrigatória (ATIVO ou INATIVO)")
    @Pattern(regexp = "^(ATIVO|INATIVO|1|2)$", message = "Situação deve ser ATIVO (1) ou INATIVO (2)")
    private String situacao;
}
