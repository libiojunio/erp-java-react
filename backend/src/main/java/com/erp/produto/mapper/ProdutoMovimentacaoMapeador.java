package com.erp.produto.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.produto.domain.ProdutoMovimentacao;

import java.util.Collection;

public class ProdutoMovimentacaoMapeador extends AbstractMapeador<ProdutoMovimentacao> {

  public static final String ID = "id";
  public static final String PRODUTO_ID = "produtoId";
  public static final String TIPO = "tipo";
  public static final String TIPO_DESCRICAO = "tipoDescricao";
  public static final String QUANTIDADE = "quantidade";
  public static final String SALDO_ANTERIOR = "saldoAnterior";
  public static final String SALDO_POSTERIOR = "saldoPosterior";
  public static final String PRECO_CUSTO_UNITARIO = "precoCustoUnitario";
  public static final String VALOR_TOTAL = "valorTotal";
  public static final String VENDA_ID = "vendaId";
  public static final String FORNECEDOR_ID = "fornecedorId";
  public static final String FORNECEDOR_NOME = "fornecedorNome";
  public static final String MOTIVO_BAIXA_ID = "motivoBaixaId";
  public static final String MOTIVO_BAIXA_NOME = "motivoBaixaNome";
  public static final String OBSERVACAO = "observacao";
  public static final String DATA_MOVIMENTACAO = "dataMovimentacao";
  public static final String CRIADO_POR = "criadoPor";

  public ProdutoMovimentacaoMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public ProdutoMovimentacaoMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, mov) -> mov.getId());
    add(PRODUTO_ID, (contexto, mov) -> mov.getProduto() != null ? mov.getProduto().getId() : null);
    add(TIPO, (contexto, mov) -> EnumPersistivelUtils.extrairCodigo(mov.getTipo()));
    add(TIPO_DESCRICAO, (contexto, mov) -> mov.getTipo() != null ? mov.getTipo().getDescricao() : null);
    add(QUANTIDADE, (contexto, mov) -> mov.getQuantidade());
    add(SALDO_ANTERIOR, (contexto, mov) -> mov.getSaldoAnterior());
    add(SALDO_POSTERIOR, (contexto, mov) -> mov.getSaldoPosterior());
    add(PRECO_CUSTO_UNITARIO, (contexto, mov) -> mov.getPrecoCustoUnitario());
    add(VALOR_TOTAL, (contexto, mov) -> mov.getValorTotal());
    add(VENDA_ID, (contexto, mov) -> mov.getVendaId());
    add(FORNECEDOR_ID, (contexto, mov) -> mov.getFornecedor() != null ? mov.getFornecedor().getId() : null);
    add(FORNECEDOR_NOME, (contexto, mov) -> mov.getFornecedor() != null ? mov.getFornecedor().getNomeRazaoSocial() : null);
    add(MOTIVO_BAIXA_ID, (contexto, mov) -> mov.getMotivoBaixa() != null ? mov.getMotivoBaixa().getId() : null);
    add(MOTIVO_BAIXA_NOME, (contexto, mov) -> mov.getMotivoBaixa() != null ? mov.getMotivoBaixa().getNome() : null);
    add(OBSERVACAO, (contexto, mov) -> mov.getObservacao());
    add(DATA_MOVIMENTACAO, (contexto, mov) -> mov.getDataMovimentacao());
    add(CRIADO_POR, (contexto, mov) -> mov.getCriadoPor());
  }
}
