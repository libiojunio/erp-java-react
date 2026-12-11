package com.erp.inicio.service;

import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.inicio.dto.InicioItemEstoqueResponse;
import com.erp.inicio.dto.InicioResumoResponse;
import com.erp.produto.domain.Produto;
import com.erp.produto.domain.ProdutoMovimentacao;
import com.erp.produto.domain.enums.TipoMovimentacaoProdutoEnum;
import com.erp.produto.repository.ProdutoMovimentacaoRepository;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InicioService {

  private final ClienteRepository clienteRepository;
  private final VeiculoRepository veiculoRepository;
  private final VendaRepository vendaRepository;
  private final ProdutoMovimentacaoRepository produtoMovimentacaoRepository;

  @Transactional(readOnly = true)
  public InicioResumoResponse obterResumoHoje() {
    return obterResumo(LocalDate.now());
  }

  @Transactional(readOnly = true)
  public InicioResumoResponse obterResumo(LocalDate dataReferencia) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    LocalDate dia = dataReferencia != null ? dataReferencia : LocalDate.now();
    LocalDateTime inicioDia = dia.atStartOfDay();
    LocalDateTime fimDia = dia.plusDays(1).atStartOfDay();

    long clientesHoje = clienteRepository.countByEmpresaIdAndCriadoEmGreaterThanEqualAndCriadoEmLessThan(
        empresaId, inicioDia, fimDia
    );
    long veiculosHoje = veiculoRepository.countByEmpresaIdAndCriadoEmGreaterThanEqualAndCriadoEmLessThan(
        empresaId, inicioDia, fimDia
    );
    long vendasHoje = vendaRepository.countByEmpresaIdAndDataVendaGreaterThanEqualAndDataVendaLessThanAndStatus(
        empresaId, inicioDia, fimDia, StatusVendaEnum.FINALIZADA
    );

    List<ProdutoMovimentacao> movimentacoes = produtoMovimentacaoRepository.findMovimentacoesDoDia(
        empresaId, inicioDia, fimDia
    );

    List<InicioItemEstoqueResponse> itensAlterados = consolidarItensEstoque(movimentacoes);

    return InicioResumoResponse.builder()
        .clientesCadastradosHoje(clientesHoje)
        .veiculosCadastradosHoje(veiculosHoje)
        .vendasRealizadasHoje(vendasHoje)
        .itensEstoqueAlteradosHoje(itensAlterados)
        .build();
  }

  private List<InicioItemEstoqueResponse> consolidarItensEstoque(List<ProdutoMovimentacao> movimentacoes) {
    Map<Long, InicioItemEstoqueResponse> porProduto = new LinkedHashMap<>();

    for (ProdutoMovimentacao mov : movimentacoes) {
      Produto produto = mov.getProduto();
      if (produto == null || produto.getId() == null) {
        continue;
      }

      Long produtoId = produto.getId();
      BigDecimal qtd = mov.getQuantidade() != null ? mov.getQuantidade() : BigDecimal.ZERO;
      boolean ehSaida = TipoMovimentacaoProdutoEnum.SAIDA_VENDA.equals(mov.getTipo())
          || TipoMovimentacaoProdutoEnum.BAIXA_MANUAL.equals(mov.getTipo());
      BigDecimal delta = ehSaida ? qtd.negate() : qtd;

      InicioItemEstoqueResponse item = porProduto.get(produtoId);
      if (item == null) {
        String unidade = produto.getUnidadeMedida() != null ? produto.getUnidadeMedida().getNome() : null;
        item = InicioItemEstoqueResponse.builder()
            .id(produtoId)
            .codigo(produto.getCodigo())
            .nome(produto.getNome())
            .unidadeMedidaNome(unidade)
            .saldoInicialDia(mov.getSaldoAnterior() != null ? mov.getSaldoAnterior() : BigDecimal.ZERO)
            .estoqueAtual(produto.getEstoqueAtual() != null ? produto.getEstoqueAtual() : BigDecimal.ZERO)
            .variacaoHoje(delta)
            .quantidadeMovimentacoes(1)
            .ultimaMovimentacaoTipo(EnumPersistivelUtils.extrairCodigo(mov.getTipo()))
            .ultimaMovimentacaoTipoDescricao(mov.getTipo() != null ? mov.getTipo().getDescricao() : null)
            .ultimaMovimentacaoEm(mov.getDataMovimentacao())
            .build();
        porProduto.put(produtoId, item);
      } else {
        item.setVariacaoHoje(item.getVariacaoHoje().add(delta));
        item.setQuantidadeMovimentacoes(item.getQuantidadeMovimentacoes() + 1);
        item.setUltimaMovimentacaoTipo(EnumPersistivelUtils.extrairCodigo(mov.getTipo()));
        item.setUltimaMovimentacaoTipoDescricao(mov.getTipo() != null ? mov.getTipo().getDescricao() : null);
        item.setUltimaMovimentacaoEm(mov.getDataMovimentacao());
      }
    }

    return porProduto.values().stream()
        .sorted(Comparator.comparing(
            InicioItemEstoqueResponse::getUltimaMovimentacaoEm,
            Comparator.nullsLast(Comparator.reverseOrder())
        ))
        .toList();
  }
}
