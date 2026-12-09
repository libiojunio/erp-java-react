package com.erp.fornecedor.dto;

import com.erp.comum.dto.PaginacaoFiltroForm;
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
public class FornecedorFiltroForm extends PaginacaoFiltroForm {

  private String nomeRazaoSocial;
  private String documento;
  private List<String> tiposPessoa;
  private List<String> situacoes;

  public Pageable toPageable(Pageable fallback) {
    if (getPage() != null || getSize() != null || getSortProperty() != null || getSortDirection() != null) {
      int defaultPage = fallback != null ? fallback.getPageNumber() : 0;
      int defaultSize = fallback != null ? fallback.getPageSize() : 10;
      return toPageable(defaultPage, defaultSize, "id", "DESC");
    }
    return fallback != null ? fallback : toPageable(0, 10, "id", "DESC");
  }
}
