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
@Schema(description = "Formulário com filtros de pesquisa e paginação para listagem de modelos")
public class ModeloFiltroForm extends PaginacaoFiltroForm {

  @Schema(description = "ID único da marca")
  private Long marcaId;

  @Schema(description = "IDs de marcas selecionadas")
  private List<Long> marcaIds;

  @Schema(description = "Nome do modelo (total ou parcial)")
  private String nome;

  @Schema(description = "Situações cadastrais (ATIVO, INATIVO)")
  private List<String> situacoes;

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
