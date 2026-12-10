package com.erp.venda.dto;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.produto.domain.Produto;
import com.erp.venda.domain.Venda;
import com.erp.venda.domain.VendaItem;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VendaResponse {

  private Long id;
  private Long empresaId;
  private Long veiculoId;
  private String veiculoPlaca;
  private String veiculoDescricao;
  private Long clienteId;
  private String clienteNome;
  private String clienteTipoPessoa;
  private String clienteDocumento;
  private LocalDateTime dataVenda;
  private Long formaPagamentoId;
  private String formaPagamentoNome;
  private Boolean formaPagamentoPermiteParcelamento;
  private Integer formaPagamentoMaximoParcelas;
  private Integer quantidadeParcelas;
  private String status;
  private String statusDescricao;
  private BigDecimal valorSubtotal;
  private BigDecimal valorDesconto;
  private BigDecimal valorTotal;
  private String observacoes;
  private Long versao;
  private LocalDateTime criadoEm;
  private String criadoPor;
  private LocalDateTime alteradoEm;
  private String alteradoPor;
  private List<VendaItemResponse> itens;

  @Data
  @Builder
  @NoArgsConstructor
  @AllArgsConstructor
  public static class VendaItemResponse {
    private Long id;
    private Long produtoId;
    private String produtoCodigo;
    private String produtoNome;
    private String tipoProdutoNome;
    private String unidadeMedidaNome;
    private BigDecimal estoqueAtual;
    private BigDecimal quantidade;
    private BigDecimal valorUnitario;
    private BigDecimal custoUnitario;
    private BigDecimal valorSubtotal;

    public static VendaItemResponse fromEntity(VendaItem item) {
      Produto p = item.getProduto();
      return VendaItemResponse.builder()
          .id(item.getId())
          .produtoId(p != null ? p.getId() : null)
          .produtoCodigo(p != null ? p.getCodigo() : null)
          .produtoNome(p != null ? p.getNome() : null)
          .tipoProdutoNome(p != null && p.getTipoProduto() != null ? p.getTipoProduto().getNome() : null)
          .unidadeMedidaNome(p != null && p.getUnidadeMedida() != null ? p.getUnidadeMedida().getNome() : null)
          .estoqueAtual(p != null ? p.getEstoqueAtual() : BigDecimal.ZERO)
          .quantidade(item.getQuantidade())
          .valorUnitario(item.getValorUnitario())
          .custoUnitario(item.getCustoUnitario())
          .valorSubtotal(item.getValorSubtotal())
          .build();
    }
  }

  public static VendaResponse fromEntity(Venda entidade) {
    if (entidade == null) {
      return null;
    }

    String veiculoDesc = null;
    if (entidade.getVeiculo() != null) {
      List<String> partes = new ArrayList<>();
      if (entidade.getVeiculo().getMarca() != null) {
        partes.add(entidade.getVeiculo().getMarca().getNome());
      }
      if (entidade.getVeiculo().getModelo() != null) {
        partes.add(entidade.getVeiculo().getModelo().getNome());
      }
      if (entidade.getVeiculo().getAnoFabricacao() != null) {
        partes.add(String.valueOf(entidade.getVeiculo().getAnoFabricacao()));
      }
      if (!partes.isEmpty()) {
        veiculoDesc = String.join(" ", partes);
      }
    }

    List<VendaItemResponse> itensResp = new ArrayList<>();
    if (entidade.getItens() != null) {
      itensResp = entidade.getItens().stream()
          .map(VendaItemResponse::fromEntity)
          .collect(Collectors.toList());
    }

    return VendaResponse.builder()
        .id(entidade.getId())
        .empresaId(entidade.getEmpresaId())
        .veiculoId(entidade.getVeiculo() != null ? entidade.getVeiculo().getId() : null)
        .veiculoPlaca(entidade.getVeiculo() != null ? entidade.getVeiculo().getPlaca() : null)
        .veiculoDescricao(veiculoDesc)
        .clienteId(entidade.getCliente() != null ? entidade.getCliente().getId() : null)
        .clienteNome(entidade.getCliente() != null ? entidade.getCliente().getNomeRazaoSocial() : null)
        .clienteTipoPessoa(
            entidade.getCliente() != null
                ? EnumPersistivelUtils.extrairCodigo(entidade.getCliente().getTipoPessoa())
                : null
        )
        .clienteDocumento(entidade.getCliente() != null ? entidade.getCliente().getDocumento() : null)
        .dataVenda(entidade.getDataVenda())
        .formaPagamentoId(entidade.getFormaPagamento() != null ? entidade.getFormaPagamento().getId() : null)
        .formaPagamentoNome(entidade.getFormaPagamento() != null ? entidade.getFormaPagamento().getNome() : null)
        .formaPagamentoPermiteParcelamento(
            entidade.getFormaPagamento() != null
                && Boolean.TRUE.equals(entidade.getFormaPagamento().getPermiteParcelamento())
        )
        .formaPagamentoMaximoParcelas(
            entidade.getFormaPagamento() != null && entidade.getFormaPagamento().getMaximoParcelas() != null
                ? entidade.getFormaPagamento().getMaximoParcelas()
                : 1
        )
        .quantidadeParcelas(entidade.getQuantidadeParcelas() != null ? entidade.getQuantidadeParcelas() : 1)
        .status(EnumPersistivelUtils.extrairCodigo(entidade.getStatus()))
        .statusDescricao(entidade.getStatus() != null ? entidade.getStatus().getDescricao() : null)
        .valorSubtotal(entidade.getValorSubtotal())
        .valorDesconto(entidade.getValorDesconto())
        .valorTotal(entidade.getValorTotal())
        .observacoes(entidade.getObservacoes())
        .versao(entidade.getVersao())
        .criadoEm(entidade.getCriadoEm())
        .criadoPor(entidade.getCriadoPor())
        .alteradoEm(entidade.getAlteradoEm())
        .alteradoPor(entidade.getAlteradoPor())
        .itens(itensResp)
        .build();
  }
}
