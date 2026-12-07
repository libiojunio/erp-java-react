package com.erp.veiculo.dto;

import com.erp.comum.dto.PaginacaoFiltroForm;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Schema(description = "Formulário com filtros de pesquisa e paginação para listagem de veículos")
public class VeiculoFiltroForm extends PaginacaoFiltroForm {

    @Schema(description = "Termo genérico de busca por placa, marca, modelo ou cor")
    private String termo;

    @Schema(description = "ID exato do veículo")
    private Long id;

    @Schema(description = "Placa atual (total ou parcial, sem hífen)")
    private String placa;

    @Schema(description = "Placa anterior (total ou parcial)")
    private String placaAnterior;

    @Schema(description = "Tipos de placa selecionados (ANTIGO, MERCOSUL)")
    private List<String> tipos;

    @Schema(description = "IDs de marcas selecionadas")
    private List<Long> marcaIds;

    @Schema(description = "IDs de modelos selecionados")
    private List<Long> modeloIds;

    @Schema(description = "Anos de fabricação selecionados")
    private List<Integer> anosFabricacao;

    @Schema(description = "IDs de cores selecionadas")
    private List<Long> corIds;

    @Schema(description = "Lista de situações cadastrais selecionadas (ATIVO, INATIVO)")
    private List<String> situacoes;

    @Schema(description = "ID de cliente vinculado")
    private Long clienteId;

    public Pageable toPageable(Pageable fallback) {
        if (getPage() != null || getSize() != null || getSortProperty() != null || getSortDirection() != null) {
            int defaultPage = 0;
            if (fallback != null) {
                defaultPage = fallback.getPageNumber();
            }

            int defaultSize = 10;
            if (fallback != null) {
                defaultSize = fallback.getPageSize();
            }

            return toPageable(defaultPage, defaultSize, "id", "DESC");
        }

        if (fallback != null) {
            return fallback;
        }

        return toPageable(0, 10, "id", "DESC");
    }
}
