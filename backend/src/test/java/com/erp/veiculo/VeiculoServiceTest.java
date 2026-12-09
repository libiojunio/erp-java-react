package com.erp.veiculo;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.veiculo.domain.Cor;
import com.erp.veiculo.domain.Marca;
import com.erp.veiculo.domain.Modelo;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.domain.enums.SituacaoVeiculoEnum;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;
import com.erp.veiculo.dto.VeiculoRequest;
import com.erp.veiculo.dto.VeiculoResponse;
import com.erp.veiculo.repository.CorRepository;
import com.erp.veiculo.repository.MarcaRepository;
import com.erp.veiculo.repository.ModeloRepository;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.veiculo.service.VeiculoService;
import com.erp.venda.repository.VendaRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VeiculoServiceTest {

  @Mock
  private VeiculoRepository veiculoRepository;

  @Mock
  private MarcaRepository marcaRepository;

  @Mock
  private ModeloRepository modeloRepository;

  @Mock
  private CorRepository corRepository;

  @Mock
  private ClienteRepository clienteRepository;

  @Mock
  private VendaRepository vendaRepository;

  @InjectMocks
  private VeiculoService veiculoService;

  private Marca marca;
  private Modelo modelo;
  private Cor cor;
  private Cliente cliente1;
  private Cliente cliente2;

  @BeforeEach
  void setUp() {
    TenantContext.setTenantId(1L);
    marca = Marca.builder().id(1L).nome("Toyota").build();
    modelo = Modelo.builder().id(10L).marca(marca).nome("Corolla").build();
    cor = Cor.builder().id(5L).nome("Prata").build();
    cliente1 = Cliente.builder().id(100L).empresaId(1L).tipoPessoa(TipoPessoaEnum.PF).nomeRazaoSocial("João Silva").build();
    cliente2 = Cliente.builder().id(101L).empresaId(1L).tipoPessoa(TipoPessoaEnum.PJ).nomeRazaoSocial("Empresa Alfa").build();
  }

  @AfterEach
  void tearDown() {
    TenantContext.clear();
  }

  @Test
  @DisplayName("Deve cadastrar veículo Mercosul vinculado a múltiplos clientes")
  void deveCadastrarVeiculoComMultiplosClientes() {
    VeiculoRequest request = VeiculoRequest.builder()
        .placa("abc1d23")
        .tipo("MERCOSUL")
        .marcaId(1L)
        .modeloId(10L)
        .anoFabricacao(2024)
        .corId(5L)
        .clienteIds(List.of(100L, 101L))
        .build();

    when(veiculoRepository.existsByEmpresaIdAndPlaca(1L, "ABC1D23")).thenReturn(false);
    when(marcaRepository.findById(1L)).thenReturn(Optional.of(marca));
    when(modeloRepository.findById(10L)).thenReturn(Optional.of(modelo));
    when(corRepository.findById(5L)).thenReturn(Optional.of(cor));
    when(clienteRepository.findByIdAndEmpresaId(100L, 1L)).thenReturn(Optional.of(cliente1));
    when(clienteRepository.findByIdAndEmpresaId(101L, 1L)).thenReturn(Optional.of(cliente2));
    when(veiculoRepository.save(any(Veiculo.class))).thenAnswer(invocation -> {
      Veiculo v = invocation.getArgument(0);
      v.setId(50L);
      return v;
    });

    VeiculoResponse response = veiculoService.criar(request);

    assertNotNull(response);
    assertEquals(50L, response.getId());
    assertEquals("ABC1D23", response.getPlaca());
    assertEquals("MERCOSUL", response.getTipo());
    assertEquals(2, response.getClientes().size());
  }

  @Test
  @DisplayName("Deve impedir vincular o mesmo cliente duas vezes para a placa")
  void deveImpedirClienteDuplicadoNaPlaca() {
    VeiculoRequest request = VeiculoRequest.builder()
        .placa("ABC1234")
        .tipo("ANTIGO")
        .marcaId(1L)
        .modeloId(10L)
        .anoFabricacao(2015)
        .corId(5L)
        .clienteIds(List.of(100L, 100L))
        .build();

    when(veiculoRepository.existsByEmpresaIdAndPlaca(1L, "ABC1234")).thenReturn(false);
    when(marcaRepository.findById(1L)).thenReturn(Optional.of(marca));
    when(modeloRepository.findById(10L)).thenReturn(Optional.of(modelo));
    when(corRepository.findById(5L)).thenReturn(Optional.of(cor));
    when(clienteRepository.findByIdAndEmpresaId(100L, 1L)).thenReturn(Optional.of(cliente1));

    BusinessException ex = assertThrows(BusinessException.class, () -> veiculoService.criar(request));
    assertTrue(ex.getMessage().contains("mesmo cliente"));
  }

  @Test
  @DisplayName("Deve preservar placa anterior automaticamente ao converter de ANTIGO para MERCOSUL")
  void devePreservarPlacaAnteriorNaConversaoParaMercosul() {
    Veiculo existente = Veiculo.builder()
        .id(7L)
        .empresaId(1L)
        .placa("ABC1234")
        .tipo(TipoPlacaEnum.ANTIGO)
        .marca(marca)
        .modelo(modelo)
        .anoFabricacao(2018)
        .cor(cor)
        .situacao(SituacaoVeiculoEnum.ATIVO)
        .versao(0L)
        .build();

    VeiculoRequest request = VeiculoRequest.builder()
        .placa("ABC1D23")
        .tipo("MERCOSUL")
        .marcaId(1L)
        .modeloId(10L)
        .anoFabricacao(2018)
        .corId(5L)
        .versao(0L)
        .clienteIds(List.of(100L))
        .build();

    when(veiculoRepository.findWithDetailsByIdAndEmpresaId(7L, 1L)).thenReturn(Optional.of(existente));
    when(veiculoRepository.existsByEmpresaIdAndPlacaAndIdNot(1L, "ABC1D23", 7L)).thenReturn(false);
    when(marcaRepository.findById(1L)).thenReturn(Optional.of(marca));
    when(modeloRepository.findById(10L)).thenReturn(Optional.of(modelo));
    when(corRepository.findById(5L)).thenReturn(Optional.of(cor));
    when(clienteRepository.findByIdAndEmpresaId(100L, 1L)).thenReturn(Optional.of(cliente1));
    when(veiculoRepository.save(any(Veiculo.class))).thenAnswer(invocation -> invocation.getArgument(0));

    VeiculoResponse atualizado = veiculoService.atualizar(7L, request);

    assertEquals("ABC1D23", atualizado.getPlaca());
    assertEquals("MERCOSUL", atualizado.getTipo());
    assertEquals("ABC1234", atualizado.getPlacaAnterior());
  }

  @Test
  @DisplayName("Deve cadastrar veículo apenas com tipo, placa e cliente vinculado quando demais campos forem opcionais")
  void deveCadastrarVeiculoApenasComCamposObrigatorios() {
    VeiculoRequest request = VeiculoRequest.builder()
        .tipo("MERCOSUL")
        .placa("XYZ9A88")
        .clienteIds(List.of(100L))
        .build();

    when(veiculoRepository.existsByEmpresaIdAndPlaca(1L, "XYZ9A88")).thenReturn(false);
    when(clienteRepository.findByIdAndEmpresaId(100L, 1L)).thenReturn(Optional.of(cliente1));
    when(veiculoRepository.save(any(Veiculo.class))).thenAnswer(invocation -> {
      Veiculo v = invocation.getArgument(0);
      v.setId(99L);
      return v;
    });

    VeiculoResponse response = veiculoService.criar(request);

    assertNotNull(response);
    assertEquals(99L, response.getId());
    assertEquals("XYZ9A88", response.getPlaca());
    assertNull(response.getMarcaId());
    assertNull(response.getModeloId());
    assertNull(response.getAnoFabricacao());
    assertNull(response.getCorId());
    assertEquals(1, response.getClientes().size());
  }

  @Test
  @DisplayName("Deve impedir exclusão de veículo vinculado a venda e inativação com orçamento em andamento")
  void deveImpedirExclusaoOuInativacaoQuandoHouverVendaOuOrcamento() {
    Veiculo veiculo = Veiculo.builder().id(7L).empresaId(1L).placa("ABC1D23").build();

    when(veiculoRepository.findByIdAndEmpresaId(7L, 1L)).thenReturn(Optional.of(veiculo));
    when(vendaRepository.existsByVeiculoId(7L)).thenReturn(true);
    assertThrows(BusinessException.class, () -> veiculoService.deletar(7L));
    verify(veiculoRepository, never()).delete(any(Veiculo.class));

    when(veiculoRepository.findWithDetailsByIdAndEmpresaId(7L, 1L)).thenReturn(Optional.of(veiculo));
    when(vendaRepository.existsByVeiculoIdAndStatus(7L, com.erp.venda.domain.enums.StatusVendaEnum.ORCAMENTO))
        .thenReturn(true);
    assertThrows(BusinessException.class, () -> veiculoService.alterarSituacao(7L, "INATIVO"));
    verify(veiculoRepository, never()).save(any(Veiculo.class));
  }
}
