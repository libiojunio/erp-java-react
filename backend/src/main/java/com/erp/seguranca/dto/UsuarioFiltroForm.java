package com.erp.seguranca.dto;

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
@Schema(description = "Formulário com filtros de pesquisa e paginação para listagem de usuários")
public class UsuarioFiltroForm extends PaginacaoFiltroForm {

  @Schema(description = "Nome do usuário (total ou parcial)")
  private String nome;

  @Schema(description = "E-mail do usuário (total ou parcial)")
  private String email;

  @Schema(description = "Identificador do perfil vinculado")
  private Long perfilId;

  @Schema(description = "Situações cadastrais (ATIVO, INATIVO, BLOQUEADO)")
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
