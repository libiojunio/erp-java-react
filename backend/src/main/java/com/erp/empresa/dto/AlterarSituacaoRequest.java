package com.erp.empresa.dto;

import io.swagger.v3.oas.annotations.media.Schema;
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
public class AlterarSituacaoRequest {

    @NotBlank(message = "A situação é obrigatória")
    @Pattern(regexp = "^(ATIVO|INATIVO|1|2)$", message = "A situação deve ser ATIVO (1) ou INATIVO (2)")
    @Schema(example = "INATIVO", allowableValues = {"ATIVO", "INATIVO", "1", "2"})
    private String situacao;
}
