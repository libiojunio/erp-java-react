package com.erp.venda.mapper;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.veiculo.domain.Veiculo;
import com.erp.venda.domain.Venda;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

public class VendaMapeador extends AbstractMapeador<Venda> {

  public static final String ID = "id";
  public static final String EMPRESA_ID = "empresaId";
  public static final String VEICULO_ID = "veiculoId";
  public static final String VEICULO_PLACA = "veiculoPlaca";
  public static final String VEICULO_DESCRICAO = "veiculoDescricao";
  public static final String CLIENTE_ID = "clienteId";
  public static final String CLIENTE_NOME = "clienteNome";
  public static final String DATA_VENDA = "dataVenda";
  public static final String FORMA_PAGAMENTO_ID = "formaPagamentoId";
  public static final String FORMA_PAGAMENTO_NOME = "formaPagamentoNome";
  public static final String QUANTIDADE_PARCELAS = "quantidadeParcelas";
  public static final String PAGAMENTO_PARCELAMENTO_RESUMO = "pagamentoParcelamentoResumo";
  public static final String STATUS = "status";
  public static final String STATUS_DESCRICAO = "statusDescricao";
  public static final String QUANTIDADE_ITENS = "quantidadeItens";
  public static final String VALOR_SUBTOTAL = "valorSubtotal";
  public static final String VALOR_DESCONTO = "valorDesconto";
  public static final String VALOR_TOTAL = "valorTotal";
  public static final String OBSERVACOES = "observacoes";
  public static final String VERSAO = "versao";

  public VendaMapeador(String... campos) {
    super(campos);
    registrarCampos();
  }

  public VendaMapeador(Collection<String> campos) {
    super(campos);
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, venda) -> venda.getId());
    add(EMPRESA_ID, (contexto, venda) -> venda.getEmpresaId());
    add(VEICULO_ID, (contexto, venda) -> venda.getVeiculo() != null ? venda.getVeiculo().getId() : null);
    add(VEICULO_PLACA, (contexto, venda) -> venda.getVeiculo() != null ? venda.getVeiculo().getPlaca() : null);
    add(VEICULO_DESCRICAO, (contexto, venda) -> formatarDescricaoVeiculo(venda.getVeiculo()));
    add(CLIENTE_ID, (contexto, venda) -> venda.getCliente() != null ? venda.getCliente().getId() : null);
    add(CLIENTE_NOME, (contexto, venda) -> venda.getCliente() != null ? venda.getCliente().getNomeRazaoSocial() : null);
    add(DATA_VENDA, (contexto, venda) -> venda.getDataVenda());
    add(FORMA_PAGAMENTO_ID, (contexto, venda) -> venda.getFormaPagamento() != null ? venda.getFormaPagamento().getId() : null);
    add(FORMA_PAGAMENTO_NOME, (contexto, venda) -> venda.getFormaPagamento() != null ? venda.getFormaPagamento().getNome() : null);
    add(QUANTIDADE_PARCELAS, (contexto, venda) -> venda.getQuantidadeParcelas() != null ? venda.getQuantidadeParcelas() : 1);
    add(PAGAMENTO_PARCELAMENTO_RESUMO, (contexto, venda) -> {
      String nome = venda.getFormaPagamento() != null ? venda.getFormaPagamento().getNome() : "-";
      int parcelas = venda.getQuantidadeParcelas() != null ? venda.getQuantidadeParcelas() : 1;
      if (parcelas > 1) {
        return nome + " (" + parcelas + "x)";
      }
      return nome;
    });
    add(STATUS, (contexto, venda) -> EnumPersistivelUtils.extrairCodigo(venda.getStatus()));
    add(STATUS_DESCRICAO, (contexto, venda) -> venda.getStatus() != null ? venda.getStatus().getDescricao() : null);
    add(QUANTIDADE_ITENS, (contexto, venda) -> venda.getItens() != null ? venda.getItens().size() : 0);
    add(VALOR_SUBTOTAL, (contexto, venda) -> venda.getValorSubtotal());
    add(VALOR_DESCONTO, (contexto, venda) -> venda.getValorDesconto());
    add(VALOR_TOTAL, (contexto, venda) -> venda.getValorTotal());
    add(OBSERVACOES, (contexto, venda) -> venda.getObservacoes());
    add(VERSAO, (contexto, venda) -> venda.getVersao());
  }

  private String formatarDescricaoVeiculo(Veiculo veiculo) {
    if (veiculo == null) {
      return null;
    }
    List<String> partes = new ArrayList<>();
    if (veiculo.getMarca() != null) {
      partes.add(veiculo.getMarca().getNome());
    }
    if (veiculo.getModelo() != null) {
      partes.add(veiculo.getModelo().getNome());
    }
    if (partes.isEmpty()) {
      return veiculo.getPlaca();
    }
    return veiculo.getPlaca() + " — " + String.join(" ", partes);
  }
}
