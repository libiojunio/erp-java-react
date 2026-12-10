package com.erp.produto;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.fornecedor.repository.FornecedorRepository;
import com.erp.produto.domain.MarcaProduto;
import com.erp.produto.domain.MotivoBaixaEstoque;
import com.erp.produto.domain.Produto;
import com.erp.produto.domain.ProdutoMovimentacao;
import com.erp.produto.domain.TipoProduto;
import com.erp.produto.domain.UnidadeMedida;
import com.erp.produto.domain.enums.TipoMovimentacaoProdutoEnum;
import com.erp.produto.dto.AdicionarEstoqueProdutoRequest;
import com.erp.produto.dto.ProdutoRequest;
import com.erp.produto.dto.ProdutoResponse;
import com.erp.produto.dto.SubtrairEstoqueProdutoRequest;
import com.erp.produto.repository.MarcaProdutoRepository;
import com.erp.produto.repository.MotivoBaixaEstoqueRepository;
import com.erp.produto.repository.ProdutoMovimentacaoRepository;
import com.erp.produto.repository.ProdutoRepository;
import com.erp.produto.repository.TipoProdutoRepository;
import com.erp.produto.repository.UnidadeMedidaRepository;
import com.erp.produto.service.ProdutoEstoqueService;
import com.erp.produto.service.ProdutoService;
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
class ProdutoServiceTest {

  @Mock
  private ProdutoRepository produtoRepository;

  @Mock
  private TipoProdutoRepository tipoProdutoRepository;

  @Mock
  private MarcaProdutoRepository marcaProdutoRepository;

  @Mock
  private UnidadeMedidaRepository unidadeMedidaRepository;

  @Mock
  private ProdutoMovimentacaoRepository movimentacaoRepository;

  @Mock
  private VendaItemRepository vendaItemRepository;

  @Mock
  private FornecedorRepository fornecedorRepository;

  @Mock
  private MotivoBaixaEstoqueRepository motivoBaixaEstoqueRepository;

  private ProdutoEstoqueService produtoEstoqueService;

  private ProdutoService produtoService;

  private TipoProduto tipoProduto;
  private MarcaProduto marcaProduto;
  private UnidadeMedida unidadeMedida;

  @BeforeEach
  void setUp() {
    TenantContext.setTenantId(1L);
    produtoEstoqueService = new ProdutoEstoqueService(
        produtoRepository,
        movimentacaoRepository,
        fornecedorRepository,
        motivoBaixaEstoqueRepository
    );
    produtoService = new ProdutoService(
        produtoRepository,
        tipoProdutoRepository,
        marcaProdutoRepository,
        unidadeMedidaRepository,
        movimentacaoRepository,
        vendaItemRepository,
        motivoBaixaEstoqueRepository,
        produtoEstoqueService
    );
    tipoProduto = TipoProduto.builder().id(10L).nome("Óleo").situacao(SituacaoRegistroEnum.ATIVO).build();
    marcaProduto = MarcaProduto.builder().id(30L).nome("Lubrax").situacao(SituacaoRegistroEnum.ATIVO).build();
    unidadeMedida = UnidadeMedida.builder().id(20L).nome("Litro (L)").situacao(SituacaoRegistroEnum.ATIVO).build();
  }

  @AfterEach
  void tearDown() {
    TenantContext.clear();
  }

  @Test
  @DisplayName("Deve cadastrar produto gerando código SKU automaticamente quando não informado")
  void deveCadastrarProdutoGerandoSkuAutomatico() {
    ProdutoRequest request = ProdutoRequest.builder()
        .tipoProdutoId(10L)
        .marcaProdutoId(30L)
        .unidadeMedidaId(20L)
        .nome("Óleo Sintético 5W30 1L")
        .estoqueMinimo(new BigDecimal("5"))
        .precoVenda(new BigDecimal("58.00"))
        .quantidadeInicial(new BigDecimal("20"))
        .precoCustoInicial(new BigDecimal("34.50"))
        .observacaoInicial("Compra inicial")
        .build();

    when(tipoProdutoRepository.findById(10L)).thenReturn(Optional.of(tipoProduto));
    when(marcaProdutoRepository.findById(30L)).thenReturn(Optional.of(marcaProduto));
    when(unidadeMedidaRepository.findById(20L)).thenReturn(Optional.of(unidadeMedida));
    when(produtoRepository.existsByEmpresaIdAndCodigoIgnoreCase(1L, "PRD-00001")).thenReturn(false);
    when(produtoRepository.save(any(Produto.class))).thenAnswer(inv -> {
      Produto p = inv.getArgument(0);
      if (p.getId() == null) {
        p.setId(1L);
      }
      return p;
    });

    ProdutoResponse response = produtoService.criar(request);

    assertNotNull(response);
    assertEquals("PRD-00001", response.getCodigo());
    assertEquals(new BigDecimal("20"), response.getEstoqueAtual());
    assertEquals(new BigDecimal("34.50"), response.getUltimoCusto());

    ArgumentCaptor<ProdutoMovimentacao> movCaptor = ArgumentCaptor.forClass(ProdutoMovimentacao.class);
    verify(movimentacaoRepository).save(movCaptor.capture());
    assertEquals(TipoMovimentacaoProdutoEnum.ENTRADA, movCaptor.getValue().getTipo());
    assertEquals(new BigDecimal("690.00"), movCaptor.getValue().getValorTotal());
  }

  @Test
  @DisplayName("Deve registrar entrada de estoque atualizando saldo, último custo e histórico")
  void deveAdicionarEstoqueComCustoPago() {
    Produto produto = Produto.builder()
        .id(5L)
        .empresaId(1L)
        .tipoProduto(tipoProduto)
        .unidadeMedida(unidadeMedida)
        .codigo("PRD-00005")
        .nome("Filtro de Óleo")
        .estoqueAtual(new BigDecimal("4"))
        .estoqueMinimo(new BigDecimal("2"))
        .ultimoCusto(new BigDecimal("18.00"))
        .precoVenda(new BigDecimal("35.00"))
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    when(produtoRepository.findByIdAndEmpresaIdComLock(5L, 1L)).thenReturn(Optional.of(produto));
    when(produtoRepository.save(any(Produto.class))).thenAnswer(inv -> inv.getArgument(0));
    when(produtoRepository.findWithDetailsByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(produto));

    AdicionarEstoqueProdutoRequest req = AdicionarEstoqueProdutoRequest.builder()
        .quantidade(new BigDecimal("6"))
        .precoCustoUnitario(new BigDecimal("21.50"))
        .observacao("NF 1234")
        .build();

    ProdutoResponse response = produtoEstoqueService.adicionarEstoque(5L, req);

    assertEquals(new BigDecimal("10"), response.getEstoqueAtual());
    assertEquals(new BigDecimal("21.50"), response.getUltimoCusto());

    ArgumentCaptor<ProdutoMovimentacao> movCaptor = ArgumentCaptor.forClass(ProdutoMovimentacao.class);
    verify(movimentacaoRepository).save(movCaptor.capture());
    assertEquals(new BigDecimal("4"), movCaptor.getValue().getSaldoAnterior());
    assertEquals(new BigDecimal("10"), movCaptor.getValue().getSaldoPosterior());
    assertEquals(new BigDecimal("129.00"), movCaptor.getValue().getValorTotal());
  }

  @Test
  @DisplayName("Deve impedir saída de venda maior que o estoque disponível")
  void deveImpedirSaidaMaiorQueEstoque() {
    Produto produto = Produto.builder()
        .id(5L)
        .empresaId(1L)
        .tipoProduto(tipoProduto)
        .unidadeMedida(unidadeMedida)
        .nome("Filtro de Ar")
        .estoqueAtual(new BigDecimal("2"))
        .build();

    when(produtoRepository.findByIdAndEmpresaIdComLock(5L, 1L)).thenReturn(Optional.of(produto));

    assertThrows(BusinessException.class, () ->
        produtoEstoqueService.registrarSaidaVenda(5L, new BigDecimal("5"), new BigDecimal("20.00"), 99L, 1L)
    );
  }

  @Test
  @DisplayName("Deve registrar subtração manual de estoque com motivo de baixa")
  void deveSubtrairEstoqueComMotivoBaixa() {
    Produto produto = Produto.builder()
        .id(5L)
        .empresaId(1L)
        .tipoProduto(tipoProduto)
        .unidadeMedida(unidadeMedida)
        .codigo("PRD-00005")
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

    when(produtoRepository.findByIdAndEmpresaIdComLock(5L, 1L)).thenReturn(Optional.of(produto));
    when(motivoBaixaEstoqueRepository.findById(1L)).thenReturn(Optional.of(motivo));
    when(produtoRepository.save(any(Produto.class))).thenAnswer(inv -> inv.getArgument(0));
    when(produtoRepository.findWithDetailsByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(produto));

    SubtrairEstoqueProdutoRequest req = SubtrairEstoqueProdutoRequest.builder()
        .quantidade(new BigDecimal("3"))
        .motivoBaixaId(1L)
        .observacao("Embalagem violada")
        .build();

    ProdutoResponse response = produtoEstoqueService.subtrairEstoque(5L, req);

    assertEquals(new BigDecimal("7"), response.getEstoqueAtual());
    ArgumentCaptor<ProdutoMovimentacao> movCaptor = ArgumentCaptor.forClass(ProdutoMovimentacao.class);
    verify(movimentacaoRepository).save(movCaptor.capture());
    assertEquals(TipoMovimentacaoProdutoEnum.BAIXA_MANUAL, movCaptor.getValue().getTipo());
    assertEquals(new BigDecimal("10"), movCaptor.getValue().getSaldoAnterior());
    assertEquals(new BigDecimal("7"), movCaptor.getValue().getSaldoPosterior());
    assertEquals(motivo, movCaptor.getValue().getMotivoBaixa());
  }

  @Test
  @DisplayName("Deve impedir exclusão de produto com movimentação de estoque e inativação com orçamento em andamento")
  void deveImpedirExclusaoComMovimentacaoOuInativacaoComOrcamento() {
    Produto produto = Produto.builder()
        .id(5L)
        .empresaId(1L)
        .tipoProduto(tipoProduto)
        .unidadeMedida(unidadeMedida)
        .codigo("PRD-00005")
        .nome("Filtro de Óleo")
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    when(produtoRepository.findByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(produto));
    when(vendaItemRepository.existsByProdutoId(5L)).thenReturn(false);
    when(movimentacaoRepository.existsByProdutoId(5L)).thenReturn(true);
    assertThrows(BusinessException.class, () -> produtoService.deletar(5L));
    verify(produtoRepository, never()).delete(any(Produto.class));

    when(produtoRepository.findWithDetailsByIdAndEmpresaId(5L, 1L)).thenReturn(Optional.of(produto));
    when(vendaItemRepository.existsByProdutoIdAndVendaStatus(5L, com.erp.venda.domain.enums.StatusVendaEnum.ORCAMENTO))
        .thenReturn(true);
    assertThrows(BusinessException.class, () -> produtoService.alterarSituacao(5L, "INATIVO"));
    verify(produtoRepository, never()).save(any(Produto.class));
  }
}
