package com.erp.produto.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.produto.domain.Produto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProdutoResponse {

  private Long id;
  private Long empresaId;
  private Long tipoProdutoId;
  private String tipoProdutoNome;
  private Long marcaProdutoId;
  private String marcaProdutoNome;
  private Long unidadeMedidaId;
  private String unidadeMedidaNome;
  private String codigo;
  private String nome;
  private String descricao;
  private BigDecimal estoqueAtual;
  private BigDecimal estoqueMinimo;
  private Boolean estoqueBaixo;
  private BigDecimal ultimoCusto;
  private BigDecimal precoVenda;
  private String situacao;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;

  public static ProdutoResponse fromEntity(Produto entidade) {
    if (entidade == null) {
      return null;
    }

    Long tipoId = null;
    String tipoNome = null;
    if (entidade.getTipoProduto() != null) {
      tipoId = entidade.getTipoProduto().getId();
      tipoNome = entidade.getTipoProduto().getNome();
    }

    Long marcaId = null;
    String marcaNome = null;
    if (entidade.getMarcaProduto() != null) {
      marcaId = entidade.getMarcaProduto().getId();
      marcaNome = entidade.getMarcaProduto().getNome();
    }

    Long unidadeId = null;
    String unidadeNome = null;
    if (entidade.getUnidadeMedida() != null) {
      unidadeId = entidade.getUnidadeMedida().getId();
      unidadeNome = entidade.getUnidadeMedida().getNome();
    }

    BigDecimal atual = entidade.getEstoqueAtual() != null ? entidade.getEstoqueAtual() : BigDecimal.ZERO;
    BigDecimal minimo = entidade.getEstoqueMinimo() != null ? entidade.getEstoqueMinimo() : BigDecimal.ZERO;
    boolean baixo = atual.compareTo(minimo) <= 0;

    return ProdutoResponse.builder()
        .id(entidade.getId())
        .empresaId(entidade.getEmpresaId())
        .tipoProdutoId(tipoId)
        .tipoProdutoNome(tipoNome)
        .marcaProdutoId(marcaId)
        .marcaProdutoNome(marcaNome)
        .unidadeMedidaId(unidadeId)
        .unidadeMedidaNome(unidadeNome)
        .codigo(entidade.getCodigo())
        .nome(entidade.getNome())
        .descricao(entidade.getDescricao())
        .estoqueAtual(atual)
        .estoqueMinimo(minimo)
        .estoqueBaixo(baixo)
        .ultimoCusto(entidade.getUltimoCusto())
        .precoVenda(entidade.getPrecoVenda())
        .situacao(EnumPersistivelUtils.extrairCodigo(entidade.getSituacao()))
        .versao(entidade.getVersao())
        .criadoEm(entidade.getCriadoEm())
        .criadoPor(entidade.getCriadoPor())
        .alteradoEm(entidade.getAlteradoEm())
        .alteradoPor(entidade.getAlteradoPor())
        .build();
  }
}
