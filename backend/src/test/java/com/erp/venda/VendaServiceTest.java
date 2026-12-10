package com.erp.venda;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.produto.domain.MarcaProduto;
import com.erp.produto.domain.Produto;
import com.erp.produto.domain.TipoProduto;
import com.erp.produto.domain.UnidadeMedida;
import com.erp.produto.repository.ProdutoRepository;
import com.erp.produto.service.ProdutoEstoqueService;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.FormaPagamento;
import com.erp.venda.domain.Venda;
import com.erp.venda.domain.VendaItem;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.dto.VendaItemRequest;
import com.erp.venda.dto.VendaRequest;
import com.erp.venda.dto.VendaResponse;
import com.erp.venda.repository.FormaPagamentoRepository;
import com.erp.venda.repository.VendaRepository;
import com.erp.venda.service.VendaService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VendaServiceTest {

  @Mock
  private VendaRepository vendaRepository;

  @Mock
  private VeiculoRepository veiculoRepository;

  @Mock
  private ClienteRepository clienteRepository;

  @Mock
  private FormaPagamentoRepository formaPagamentoRepository;

  @Mock
  private ProdutoRepository produtoRepository;

  @Mock
  private ProdutoEstoqueService produtoEstoqueService;

  @InjectMocks
  private VendaService vendaService;

  private Veiculo veiculo;
  private Cliente clienteVinculado;
  private Cliente clienteNaoVinculado;
  private FormaPagamento formaPagamento;
  private Produto produto;

  @BeforeEach
  void setUp() {
    TenantContext.setTenantId(1L);
    clienteVinculado = Cliente.builder()
        .id(10L)
        .empresaId(1L)
        .tipoPessoa(TipoPessoaEnum.PF)
        .nomeRazaoSocial("Carlos Eduardo")
        .build();
    clienteNaoVinculado = Cliente.builder()
        .id(20L)
        .empresaId(1L)
        .tipoPessoa(TipoPessoaEnum.PF)
        .nomeRazaoSocial("Outro Cliente")
        .build();

    veiculo = Veiculo.builder()
        .id(50L)
        .empresaId(1L)
        .placa("ABC1D23")
        .tipo(TipoPlacaEnum.MERCOSUL)
        .build();
    veiculo.adicionarCliente(clienteVinculado);

    formaPagamento = FormaPagamento.builder().id(1L).nome("PIX").situacao(SituacaoRegistroEnum.ATIVO).build();

    TipoProduto tipoProduto = TipoProduto.builder().id(1L).nome("Óleo").situacao(SituacaoRegistroEnum.ATIVO).build();
    MarcaProduto marcaProduto = MarcaProduto.builder().id(3L).nome("Lubrax").situacao(SituacaoRegistroEnum.ATIVO).build();
    UnidadeMedida unidadeMedida = UnidadeMedida.builder().id(2L).nome("Litro (L)").situacao(SituacaoRegistroEnum.ATIVO).build();
    produto = Produto.builder()
        .id(100L)
        .empresaId(1L)
        .tipoProduto(tipoProduto)
        .marcaProduto(marcaProduto)
        .unidadeMedida(unidadeMedida)
        .codigo("PRD-00100")
        .nome("Óleo 5W30")
        .estoqueAtual(new BigDecimal("10"))
        .ultimoCusto(new BigDecimal("30.00"))
        .precoVenda(new BigDecimal("55.00"))
        .build();
  }

  @AfterEach
  void tearDown() {
    TenantContext.clear();
  }

  @Test
  @DisplayName("Deve validar que o cliente selecionado está vinculado à placa")
  void deveValidarClienteVinculadoAPlaca() {
    VendaRequest request = VendaRequest.builder()
        .veiculoId(50L)
        .clienteId(20L)
        .formaPagamentoId(1L)
        .dataVenda(LocalDateTime.now())
        .itens(List.of(VendaItemRequest.builder()
            .produtoId(100L)
            .quantidade(new BigDecimal("2"))
            .valorUnitario(new BigDecimal("55.00"))
            .build()))
        .build();

    when(veiculoRepository.findWithDetailsByIdAndEmpresaId(50L, 1L)).thenReturn(Optional.of(veiculo));
    when(clienteRepository.findByIdAndEmpresaId(20L, 1L)).thenReturn(Optional.of(clienteNaoVinculado));

    assertThrows(BusinessException.class, () -> vendaService.criar(request));
  }

  @Test
  @DisplayName("Deve criar e finalizar venda realizando baixa de estoque por item")
  void deveCriarEFinalizarVendaComBaixaDeEstoque() {
    VendaRequest request = VendaRequest.builder()
        .veiculoId(50L)
        .clienteId(10L)
        .formaPagamentoId(1L)
        .dataVenda(LocalDateTime.now())
        .valorDesconto(new BigDecimal("10.00"))
        .finalizar(true)
        .itens(List.of(VendaItemRequest.builder()
            .produtoId(100L)
            .quantidade(new BigDecimal("4"))
            .valorUnitario(new BigDecimal("55.00"))
            .build()))
        .build();

    when(veiculoRepository.findWithDetailsByIdAndEmpresaId(50L, 1L)).thenReturn(Optional.of(veiculo));
    when(clienteRepository.findByIdAndEmpresaId(10L, 1L)).thenReturn(Optional.of(clienteVinculado));
    when(formaPagamentoRepository.findById(1L)).thenReturn(Optional.of(formaPagamento));
    when(produtoRepository.findByIdAndEmpresaId(100L, 1L)).thenReturn(Optional.of(produto));
    when(vendaRepository.save(any(Venda.class))).thenAnswer(inv -> {
      Venda v = inv.getArgument(0);
      v.setId(500L);
      return v;
    });
    when(vendaRepository.findWithDetailsByIdAndEmpresaId(500L, 1L)).thenAnswer(inv -> Optional.of(
        Venda.builder()
            .id(500L)
            .empresaId(1L)
            .veiculo(veiculo)
            .cliente(clienteVinculado)
            .formaPagamento(formaPagamento)
            .dataVenda(request.getDataVenda())
            .status(StatusVendaEnum.FINALIZADA)
            .valorSubtotal(new BigDecimal("220.00"))
            .valorDesconto(new BigDecimal("10.00"))
            .valorTotal(new BigDecimal("210.00"))
            .itens(List.of(VendaItem.builder()
                .id(1L)
                .produto(produto)
                .quantidade(new BigDecimal("4"))
                .valorUnitario(new BigDecimal("55.00"))
                .custoUnitario(new BigDecimal("30.00"))
                .valorSubtotal(new BigDecimal("220.00"))
                .build()))
            .build()
    ));

    VendaResponse response = vendaService.criar(request);

    assertNotNull(response);
    assertEquals("FINALIZADA", response.getStatus());
    assertEquals(new BigDecimal("210.00"), response.getValorTotal());
    verify(produtoEstoqueService).registrarSaidaVenda(100L, new BigDecimal("4"), new BigDecimal("30.00"), 500L, 1L);
  }

  @Test
  @DisplayName("Deve estornar estoque ao cancelar uma venda finalizada")
  void deveEstornarEstoqueAoCancelarVendaFinalizada() {
    Venda vendaFinalizada = Venda.builder()
        .id(700L)
        .empresaId(1L)
        .veiculo(veiculo)
        .cliente(clienteVinculado)
        .formaPagamento(formaPagamento)
        .dataVenda(LocalDateTime.now())
        .status(StatusVendaEnum.FINALIZADA)
        .itens(List.of(VendaItem.builder()
            .id(1L)
            .produto(produto)
            .quantidade(new BigDecimal("3"))
            .valorUnitario(new BigDecimal("55.00"))
            .custoUnitario(new BigDecimal("30.00"))
            .valorSubtotal(new BigDecimal("165.00"))
            .build()))
        .build();

    when(vendaRepository.findWithDetailsByIdAndEmpresaId(700L, 1L)).thenReturn(Optional.of(vendaFinalizada));
    when(vendaRepository.save(any(Venda.class))).thenAnswer(inv -> inv.getArgument(0));

    VendaResponse response = vendaService.cancelar(700L);

    assertEquals("CANCELADA", response.getStatus());
    verify(produtoEstoqueService).registrarEstornoVenda(100L, new BigDecimal("3"), new BigDecimal("30.00"), 700L, 1L);
  }

  @Test
  @DisplayName("Deve validar limite máximo de parcelas permitido pela forma de pagamento")
  void deveValidarMaximoParcelasDaFormaPagamento() {
    FormaPagamento cartao = FormaPagamento.builder()
        .id(2L)
        .nome("Cartão de Crédito")
        .permiteParcelamento(true)
        .maximoParcelas(12)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    VendaRequest request = VendaRequest.builder()
        .veiculoId(50L)
        .clienteId(10L)
        .formaPagamentoId(2L)
        .quantidadeParcelas(15)
        .dataVenda(LocalDateTime.now())
        .itens(List.of(VendaItemRequest.builder()
            .produtoId(100L)
            .quantidade(new BigDecimal("1"))
            .valorUnitario(new BigDecimal("55.00"))
            .build()))
        .build();

    when(veiculoRepository.findWithDetailsByIdAndEmpresaId(50L, 1L)).thenReturn(Optional.of(veiculo));
    when(clienteRepository.findByIdAndEmpresaId(10L, 1L)).thenReturn(Optional.of(clienteVinculado));
    when(formaPagamentoRepository.findById(2L)).thenReturn(Optional.of(cartao));

    assertThrows(BusinessException.class, () -> vendaService.criar(request));
  }
}
