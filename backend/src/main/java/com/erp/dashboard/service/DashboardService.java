package com.erp.dashboard.service;

import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.dashboard.dto.DashboardItemEstoqueResponse;
import com.erp.dashboard.dto.DashboardResumoResponse;
import com.erp.peca.domain.Peca;
import com.erp.peca.domain.PecaMovimentacao;
import com.erp.peca.domain.enums.TipoMovimentacaoPecaEnum;
import com.erp.peca.repository.PecaMovimentacaoRepository;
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
public class DashboardService {

  private final ClienteRepository clienteRepository;
  private final VeiculoRepository veiculoRepository;
  private final VendaRepository vendaRepository;
  private final PecaMovimentacaoRepository pecaMovimentacaoRepository;

  @Transactional(readOnly = true)
  public DashboardResumoResponse obterResumoHoje() {
    return obterResumo(LocalDate.now());
  }

  @Transactional(readOnly = true)
  public DashboardResumoResponse obterResumo(LocalDate dataReferencia) {
    Long empresaId = obterEmpresaAtivaId();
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

    List<PecaMovimentacao> movimentacoes = pecaMovimentacaoRepository.findMovimentacoesDoDia(
        empresaId, inicioDia, fimDia
    );

    List<DashboardItemEstoqueResponse> itensAlterados = consolidarItensEstoque(movimentacoes);

    return DashboardResumoResponse.builder()
        .clientesCadastradosHoje(clientesHoje)
        .veiculosCadastradosHoje(veiculosHoje)
        .vendasRealizadasHoje(vendasHoje)
        .itensEstoqueAlteradosHoje(itensAlterados)
        .build();
  }

  private List<DashboardItemEstoqueResponse> consolidarItensEstoque(List<PecaMovimentacao> movimentacoes) {
    Map<Long, DashboardItemEstoqueResponse> porPeca = new LinkedHashMap<>();

    for (PecaMovimentacao mov : movimentacoes) {
      Peca peca = mov.getPeca();
      if (peca == null || peca.getId() == null) {
        continue;
      }

      Long pecaId = peca.getId();
      BigDecimal qtd = mov.getQuantidade() != null ? mov.getQuantidade() : BigDecimal.ZERO;
      boolean ehSaida = TipoMovimentacaoPecaEnum.SAIDA_VENDA.equals(mov.getTipo())
          || TipoMovimentacaoPecaEnum.BAIXA_MANUAL.equals(mov.getTipo());
      BigDecimal delta = ehSaida ? qtd.negate() : qtd;

      DashboardItemEstoqueResponse item = porPeca.get(pecaId);
      if (item == null) {
        String unidade = peca.getUnidadeMedida() != null ? peca.getUnidadeMedida().getNome() : null;
        item = DashboardItemEstoqueResponse.builder()
            .id(pecaId)
            .codigo(peca.getCodigo())
            .nome(peca.getNome())
            .unidadeMedidaNome(unidade)
            .saldoInicialDia(mov.getSaldoAnterior() != null ? mov.getSaldoAnterior() : BigDecimal.ZERO)
            .estoqueAtual(peca.getEstoqueAtual() != null ? peca.getEstoqueAtual() : BigDecimal.ZERO)
            .variacaoHoje(delta)
            .quantidadeMovimentacoes(1)
            .ultimaMovimentacaoTipo(EnumPersistivelUtils.extrairCodigo(mov.getTipo()))
            .ultimaMovimentacaoTipoDescricao(mov.getTipo() != null ? mov.getTipo().getDescricao() : null)
            .ultimaMovimentacaoEm(mov.getDataMovimentacao())
            .build();
        porPeca.put(pecaId, item);
      } else {
        item.setVariacaoHoje(item.getVariacaoHoje().add(delta));
        item.setQuantidadeMovimentacoes(item.getQuantidadeMovimentacoes() + 1);
        item.setUltimaMovimentacaoTipo(EnumPersistivelUtils.extrairCodigo(mov.getTipo()));
        item.setUltimaMovimentacaoTipoDescricao(mov.getTipo() != null ? mov.getTipo().getDescricao() : null);
        item.setUltimaMovimentacaoEm(mov.getDataMovimentacao());
      }
    }

    return porPeca.values().stream()
        .sorted(Comparator.comparing(
            DashboardItemEstoqueResponse::getUltimaMovimentacaoEm,
            Comparator.nullsLast(Comparator.reverseOrder())
        ))
        .toList();
  }

  private Long obterEmpresaAtivaId() {
    Long empresaId = TenantContext.getTenantId();
    if (empresaId == null) {
      throw new BusinessException("Nenhuma empresa ativa identificada na sessão");
    }
    return empresaId;
  }
}
