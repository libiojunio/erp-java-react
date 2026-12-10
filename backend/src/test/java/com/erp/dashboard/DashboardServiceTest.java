package com.erp.dashboard;

import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.dashboard.dto.DashboardItemEstoqueResponse;
import com.erp.dashboard.dto.DashboardResumoResponse;
import com.erp.dashboard.service.DashboardService;
import com.erp.produto.domain.Produto;
import com.erp.produto.domain.ProdutoMovimentacao;
import com.erp.produto.domain.UnidadeMedida;
import com.erp.produto.domain.enums.TipoMovimentacaoProdutoEnum;
import com.erp.produto.repository.ProdutoMovimentacaoRepository;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

  @Mock
  private ClienteRepository clienteRepository;

  @Mock
  private VeiculoRepository veiculoRepository;

  @Mock
  private VendaRepository vendaRepository;

  @Mock
  private ProdutoMovimentacaoRepository produtoMovimentacaoRepository;

  @InjectMocks
  private DashboardService dashboardService;

  @BeforeEach
  void setUp() {
    TenantContext.setTenantId(1L);
  }

  @AfterEach
  void tearDown() {
    TenantContext.clear();
  }

  @Test
  @DisplayName("Deve retornar contadores diários e consolidar itens de estoque alterados no dia")
  void deveRetornarResumoDiarioConsolidado() {
    LocalDate dia = LocalDate.of(2026, 12, 9);
    LocalDateTime inicio = dia.atStartOfDay();
    LocalDateTime fim = dia.plusDays(1).atStartOfDay();

    when(clienteRepository.countByEmpresaIdAndCriadoEmGreaterThanEqualAndCriadoEmLessThan(1L, inicio, fim))
        .thenReturn(3L);
    when(veiculoRepository.countByEmpresaIdAndCriadoEmGreaterThanEqualAndCriadoEmLessThan(1L, inicio, fim))
        .thenReturn(2L);
    when(vendaRepository.countByEmpresaIdAndDataVendaGreaterThanEqualAndDataVendaLessThanAndStatus(
        1L, inicio, fim, StatusVendaEnum.FINALIZADA))
        .thenReturn(4L);

    UnidadeMedida un = UnidadeMedida.builder().id(1L).nome("UN").build();
    Produto filtro = Produto.builder()
        .id(10L)
        .codigo("PRD-00010")
        .nome("Filtro de Óleo")
        .unidadeMedida(un)
        .estoqueAtual(new BigDecimal("18"))
        .build();

    ProdutoMovimentacao mov1 = ProdutoMovimentacao.builder()
        .id(100L)
        .produto(filtro)
        .empresaId(1L)
        .tipo(TipoMovimentacaoProdutoEnum.ENTRADA)
        .quantidade(new BigDecimal("10"))
        .saldoAnterior(new BigDecimal("10"))
        .saldoPosterior(new BigDecimal("20"))
        .dataMovimentacao(dia.atTime(9, 15))
        .build();

    ProdutoMovimentacao mov2 = ProdutoMovimentacao.builder()
        .id(101L)
        .produto(filtro)
        .empresaId(1L)
        .tipo(TipoMovimentacaoProdutoEnum.SAIDA_VENDA)
        .quantidade(new BigDecimal("2"))
        .saldoAnterior(new BigDecimal("20"))
        .saldoPosterior(new BigDecimal("18"))
        .dataMovimentacao(dia.atTime(15, 40))
        .build();

    when(produtoMovimentacaoRepository.findMovimentacoesDoDia(1L, inicio, fim))
        .thenReturn(List.of(mov1, mov2));

    DashboardResumoResponse resumo = dashboardService.obterResumo(dia);

    assertEquals(3L, resumo.getClientesCadastradosHoje());
    assertEquals(2L, resumo.getVeiculosCadastradosHoje());
    assertEquals(4L, resumo.getVendasRealizadasHoje());
    assertEquals(1, resumo.getItensEstoqueAlteradosHoje().size());

    DashboardItemEstoqueResponse item = resumo.getItensEstoqueAlteradosHoje().get(0);
    assertEquals(10L, item.getId());
    assertEquals("PRD-00010", item.getCodigo());
    assertEquals("Filtro de Óleo", item.getNome());
    assertEquals(new BigDecimal("10"), item.getSaldoInicialDia());
    assertEquals(new BigDecimal("18"), item.getEstoqueAtual());
    assertEquals(new BigDecimal("8"), item.getVariacaoHoje());
    assertEquals(2, item.getQuantidadeMovimentacoes());
    assertEquals("SAIDA_VENDA", item.getUltimaMovimentacaoTipo());
  }
}
