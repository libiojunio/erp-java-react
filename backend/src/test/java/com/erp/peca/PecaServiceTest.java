package com.erp.peca;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.fornecedor.repository.FornecedorRepository;
import com.erp.peca.domain.MarcaPeca;
import com.erp.peca.domain.MotivoBaixaEstoque;
import com.erp.peca.domain.Peca;
import com.erp.peca.domain.PecaMovimentacao;
import com.erp.peca.domain.TipoPeca;
import com.erp.peca.domain.UnidadeMedida;
import com.erp.peca.domain.enums.TipoMovimentacaoPecaEnum;
import com.erp.peca.dto.AdicionarEstoquePecaRequest;
import com.erp.peca.dto.PecaRequest;
import com.erp.peca.dto.PecaResponse;
import com.erp.peca.dto.SubtrairEstoquePecaRequest;
import com.erp.peca.repository.MarcaPecaRepository;
import com.erp.peca.repository.MotivoBaixaEstoqueRepository;
import com.erp.peca.repository.PecaMovimentacaoRepository;
import com.erp.peca.repository.PecaRepository;
import com.erp.peca.repository.TipoPecaRepository;
import com.erp.peca.repository.UnidadeMedidaRepository;
import com.erp.peca.service.PecaEstoqueService;
import com.erp.peca.service.PecaService;
import com.erp.venda.repository.VendaItemRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PecaServiceTest {

  @Mock
  private PecaRepository pecaRepository;

  @Mock
  private TipoPecaRepository tipoPecaRepository;

  @Mock
  private MarcaPecaRepository marcaPecaRepository;

  @Mock
  private UnidadeMedidaRepository unidadeMedidaRepository;

  @Mock
  private PecaMovimentacaoRepository movimentacaoRepository;

  @Mock
  private VendaItemRepository vendaItemRepository;

  @Mock
  private FornecedorRepository fornecedorRepository;

  @Mock
  private MotivoBaixaEstoqueRepository motivoBaixaEstoqueRepository;

  private PecaEstoqueService pecaEstoqueService;

  private PecaService pecaService;

  private TipoPeca tipoPeca;
  private MarcaPeca marcaPeca;
  private UnidadeMedida unidadeMedida;

  @BeforeEach
  void setUp() {
    TenantContext.setTenantId(1L);
    pecaEstoqueService = new PecaEstoqueService(
        pecaRepository,
        movimentacaoRepository,
        fornecedorRepository,
        motivoBaixaEstoqueRepository
    );
    pecaService = new PecaService(
        pecaRepository,
        tipoPecaRepository,
        marcaPecaRepository,
        unidadeMedidaRepository,
        movimentacaoRepository,
        vendaItemRepository,
        motivoBaixaEstoqueRepository,
        pecaEstoqueService
    );
    tipoPeca = TipoPeca.builder().id(10L).nome("Óleo").situacao(SituacaoRegistroEnum.ATIVO).build();
    marcaPeca = MarcaPeca.builder().id(30L).nome("Lubrax").situacao(SituacaoRegistroEnum.ATIVO).build();
    unidadeMedida = UnidadeMedida.builder().id(20L).nome("Litro (L)").situacao(SituacaoRegistroEnum.ATIVO).build();
  }

  @AfterEach
  void tearDown() {
    TenantContext.clear();
  }

  @Test
  @DisplayName("Deve cadastrar peça gerando código SKU automaticamente quando não informado")
  void deveCadastrarPecaGerandoSkuAutomatico() {
    PecaRequest request = PecaRequest.builder()
        .tipoPecaId(10L)
        .marcaPecaId(30L)
        .unidadeMedidaId(20L)
        .nome("Óleo Sintético 5W30 1L")
        .estoqueMinimo(new BigDecimal("5"))
        .precoVenda(new BigDecimal("58.00"))
        .quantidadeInicial(new BigDecimal("20"))
        .precoCustoInicial(new BigDecimal("34.50"))
        .observacaoInicial("Compra inicial")
        .build();

    when(tipoPecaRepository.findById(10L)).thenReturn(Optional.of(tipoPeca));
    when(marcaPecaRepository.findById(30L)).thenReturn(Optional.of(marcaPeca));
    when(unidadeMedidaRepository.findById(20L)).thenReturn(Optional.of(unidadeMedida));
    when(pecaRepository.existsByEmpresaIdAndCodigoIgnoreCase(1L, "PEC-00001")).thenReturn(false);
    when(pecaRepository.save(any(Peca.class))).thenAnswer(inv -> {
      Peca p = inv.getArgument(0);
      if (p.getId() == null) {
        p.setId(1L);
      }
      return p;
    });

    PecaResponse response = pecaService.criar(request);

    assertNotNull(response);
    assertEquals("PEC-00001", response.getCodigo());
    assertEquals(new BigDecimal("20"), response.getEstoqueAtual());
    assertEquals(new BigDecimal("34.50"), response.getUltimoCusto());

    ArgumentCaptor<PecaMovimentacao> movCaptor = ArgumentCaptor.forClass(PecaMovimentacao.class);
    verify(movimentacaoRepository).save(movCaptor.capture());
    assertEquals(TipoMovimentacaoPecaEnum.ENTRADA, movCaptor.getValue().getTipo());
    assertEquals(new BigDecimal("690.00"), movCaptor.getValue().getValorTotal());
  }

  @Test
  @DisplayName("Deve registrar entrada de estoque atualizando saldo, último custo e histórico")
  void deveAdicionarEstoqueComCustoPago() {
    Peca peca = Peca.builder()
        .id(5L)
        .empresaId(1L)
        .tipoPeca(tipoPeca)
        .unidadeMedida(unidadeMedida)
        .codigo("PEC-00005")
        .nome("Filtro de Óleo")
        .estoqueAtual(new BigDecimal("4"))
        .estoqueMinimo(new BigDecimal("2"))
        .ultimoCusto(new BigDecimal("18.00"))
        .precoVenda(new BigDecimal("35.00"))
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    when(pecaRepository.findByIdAndEmpresaIdComLock(5L, 1L)).thenReturn(Optional.of(peca));
    when(pecaRepository.save(any(Peca.class))).thenAnswer(inv -> inv.getArgument(0));
    when(pecaRepository.findWithDetailsByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(peca));

    AdicionarEstoquePecaRequest req = AdicionarEstoquePecaRequest.builder()
        .quantidade(new BigDecimal("6"))
        .precoCustoUnitario(new BigDecimal("21.50"))
        .observacao("NF 1234")
        .build();

    PecaResponse response = pecaEstoqueService.adicionarEstoque(5L, req);

    assertEquals(new BigDecimal("10"), response.getEstoqueAtual());
    assertEquals(new BigDecimal("21.50"), response.getUltimoCusto());

    ArgumentCaptor<PecaMovimentacao> movCaptor = ArgumentCaptor.forClass(PecaMovimentacao.class);
    verify(movimentacaoRepository).save(movCaptor.capture());
    assertEquals(new BigDecimal("4"), movCaptor.getValue().getSaldoAnterior());
    assertEquals(new BigDecimal("10"), movCaptor.getValue().getSaldoPosterior());
    assertEquals(new BigDecimal("129.00"), movCaptor.getValue().getValorTotal());
  }

  @Test
  @DisplayName("Deve impedir saída de venda maior que o estoque disponível")
  void deveImpedirSaidaMaiorQueEstoque() {
    Peca peca = Peca.builder()
        .id(5L)
        .empresaId(1L)
        .tipoPeca(tipoPeca)
        .unidadeMedida(unidadeMedida)
        .nome("Filtro de Ar")
        .estoqueAtual(new BigDecimal("2"))
        .build();

    when(pecaRepository.findByIdAndEmpresaIdComLock(5L, 1L)).thenReturn(Optional.of(peca));

    assertThrows(BusinessException.class, () ->
        pecaEstoqueService.registrarSaidaVenda(5L, new BigDecimal("5"), new BigDecimal("20.00"), 99L, 1L)
    );
  }

  @Test
  @DisplayName("Deve registrar subtração manual de estoque com motivo de baixa")
  void deveSubtrairEstoqueComMotivoBaixa() {
    Peca peca = Peca.builder()
        .id(5L)
        .empresaId(1L)
        .tipoPeca(tipoPeca)
        .unidadeMedida(unidadeMedida)
        .codigo("PEC-00005")
        .nome("Filtro de Óleo")
        .estoqueAtual(new BigDecimal("10"))
        .estoqueMinimo(new BigDecimal("2"))
        .ultimoCusto(new BigDecimal("18.00"))
        .precoVenda(new BigDecimal("35.00"))
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    MotivoBaixaEstoque motivo = MotivoBaixaEstoque.builder()
        .id(1L)
        .nome("Item estragado / danificado")
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    when(pecaRepository.findByIdAndEmpresaIdComLock(5L, 1L)).thenReturn(Optional.of(peca));
    when(motivoBaixaEstoqueRepository.findById(1L)).thenReturn(Optional.of(motivo));
    when(pecaRepository.save(any(Peca.class))).thenAnswer(inv -> inv.getArgument(0));
    when(pecaRepository.findWithDetailsByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(peca));

    SubtrairEstoquePecaRequest req = SubtrairEstoquePecaRequest.builder()
        .quantidade(new BigDecimal("3"))
        .motivoBaixaId(1L)
        .observacao("Embalagem violada")
        .build();

    PecaResponse response = pecaEstoqueService.subtrairEstoque(5L, req);

    assertEquals(new BigDecimal("7"), response.getEstoqueAtual());
    ArgumentCaptor<PecaMovimentacao> movCaptor = ArgumentCaptor.forClass(PecaMovimentacao.class);
    verify(movimentacaoRepository).save(movCaptor.capture());
    assertEquals(TipoMovimentacaoPecaEnum.BAIXA_MANUAL, movCaptor.getValue().getTipo());
    assertEquals(new BigDecimal("10"), movCaptor.getValue().getSaldoAnterior());
    assertEquals(new BigDecimal("7"), movCaptor.getValue().getSaldoPosterior());
    assertEquals(motivo, movCaptor.getValue().getMotivoBaixa());
  }

  @Test
  @DisplayName("Deve impedir exclusão de produto com movimentação de estoque e inativação com orçamento em andamento")
  void deveImpedirExclusaoComMovimentacaoOuInativacaoComOrcamento() {
    Peca peca = Peca.builder()
        .id(5L)
        .empresaId(1L)
        .tipoPeca(tipoPeca)
        .unidadeMedida(unidadeMedida)
        .codigo("PEC-00005")
        .nome("Filtro de Óleo")
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    when(pecaRepository.findByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(peca));
    when(vendaItemRepository.existsByPecaId(5L)).thenReturn(false);
    when(movimentacaoRepository.existsByPecaId(5L)).thenReturn(true);
    assertThrows(BusinessException.class, () -> pecaService.deletar(5L));
    verify(pecaRepository, never()).delete(any(Peca.class));

    when(pecaRepository.findWithDetailsByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(peca));
    when(vendaItemRepository.existsByPecaIdAndVendaStatus(5L, com.erp.venda.domain.enums.StatusVendaEnum.ORCAMENTO))
        .thenReturn(true);
    assertThrows(BusinessException.class, () -> pecaService.alterarSituacao(5L, "INATIVO"));
    verify(pecaRepository, never()).save(any(Peca.class));
  }
}
