package com.erp.veiculo.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VeiculoRequest {

    @NotBlank(message = "A placa do veículo é obrigatória")
    @Schema(example = "ABC1D23")
    private String placa;

    @Schema(example = "ABC1234")
    private String placaAnterior;

    @NotBlank(message = "O tipo da placa é obrigatório")
    @Schema(example = "MERCOSUL")
    private String tipo;

    private Long marcaId;

    private Long modeloId;

    @Min(value = 1990, message = "O ano de fabricação deve ser no mínimo 1990")
    @Max(value = 2026, message = "O ano de fabricação deve ser no máximo 2026")
    private Integer anoFabricacao;

    private Long corId;

    private Long versao;

    @NotEmpty(message = "É obrigatório vincular pelo menos um cliente ao veículo")
    @Builder.Default
    private List<Long> clienteIds = new ArrayList<>();
}
