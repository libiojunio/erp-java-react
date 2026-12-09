package com.erp.veiculo;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.veiculo.domain.Cor;
import com.erp.veiculo.domain.Marca;
import com.erp.veiculo.domain.Modelo;
import com.erp.veiculo.dto.CorRequest;
import com.erp.veiculo.dto.CorResponse;
import com.erp.veiculo.dto.MarcaRequest;
import com.erp.veiculo.dto.MarcaResponse;
import com.erp.veiculo.dto.ModeloRequest;
import com.erp.veiculo.dto.ModeloResponse;
import com.erp.veiculo.repository.CorRepository;
import com.erp.veiculo.repository.MarcaRepository;
import com.erp.veiculo.repository.ModeloRepository;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.veiculo.service.CorService;
import com.erp.veiculo.service.MarcaService;
import com.erp.veiculo.service.ModeloService;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CadastrosVeiculoAuxiliaresTest {

  @Mock
  private MarcaRepository marcaRepository;

  @Mock
  private ModeloRepository modeloRepository;

  @Mock
  private CorRepository corRepository;

  @Mock
  private VeiculoRepository veiculoRepository;

  @Mock
  private VendaRepository vendaRepository;

  @InjectMocks
  private MarcaService marcaService;

  @InjectMocks
  private ModeloService modeloService;

  @InjectMocks
  private CorService corService;

  @Test
  @DisplayName("Deve cadastrar marca com sucesso e rejeitar duplicidade")
  void deveCadastrarMarcaERejeitarDuplicidade() {
    MarcaRequest request = MarcaRequest.builder().nome("Honda").build();
    when(marcaRepository.existsByNomeIgnoreCase("Honda")).thenReturn(false);
    when(marcaRepository.save(any(Marca.class))).thenAnswer(inv -> {
      Marca m = inv.getArgument(0);
      m.setId(10L);
      return m;
    });

    MarcaResponse response = marcaService.criar(request);
    assertEquals(10L, response.getId());
    assertEquals("Honda", response.getNome());
    assertEquals("ATIVO", response.getSituacao());

    when(marcaRepository.existsByNomeIgnoreCase("Honda")).thenReturn(true);
    assertThrows(BusinessException.class, () -> marcaService.criar(request));
  }

  @Test
  @DisplayName("Deve cadastrar modelo vinculado à marca")
  void deveCadastrarModeloVinculadoAMarca() {
    Marca marca = Marca.builder().id(1L).nome("Toyota").situacao(SituacaoRegistroEnum.ATIVO).build();
    ModeloRequest request = ModeloRequest.builder().marcaId(1L).nome("Corolla Cross").build();

    when(marcaRepository.findById(1L)).thenReturn(Optional.of(marca));
    when(modeloRepository.existsByMarcaIdAndNomeIgnoreCase(1L, "Corolla Cross")).thenReturn(false);
    when(modeloRepository.save(any(Modelo.class))).thenAnswer(inv -> {
      Modelo m = inv.getArgument(0);
      m.setId(25L);
      return m;
    });

    ModeloResponse response = modeloService.criar(request);
    assertEquals(25L, response.getId());
    assertEquals(1L, response.getMarcaId());
    assertEquals("Toyota", response.getMarcaNome());
    assertEquals("Corolla Cross", response.getNome());
  }

  @Test
  @DisplayName("Deve cadastrar cor e impedir exclusão quando vinculada a veículo")
  void deveCadastrarCorEImpedirExclusaoEmUso() {
    CorRequest request = CorRequest.builder().nome("Azul").build();
    when(corRepository.existsByNomeIgnoreCase("Azul")).thenReturn(false);
    when(corRepository.save(any(Cor.class))).thenAnswer(inv -> {
      Cor c = inv.getArgument(0);
      c.setId(5L);
      return c;
    });

    CorResponse response = corService.criar(request);
    assertEquals(5L, response.getId());
    assertEquals("Azul", response.getNome());

    Cor corExistente = Cor.builder().id(5L).nome("Azul").build();
    when(corRepository.findById(5L)).thenReturn(Optional.of(corExistente));
    when(veiculoRepository.existsByCorId(5L)).thenReturn(true);

    assertThrows(BusinessException.class, () -> corService.deletar(5L));
    verify(corRepository, never()).delete(any(Cor.class));
  }

  @Test
  @DisplayName("Deve impedir inativação de cor, marca e modelo quando houver orçamento em andamento")
  void deveImpedirInativacaoQuandoHouverOrcamentoEmAndamento() {
    Cor cor = Cor.builder().id(5L).nome("Azul").situacao(SituacaoRegistroEnum.ATIVO).build();
    Marca marca = Marca.builder().id(1L).nome("Honda").situacao(SituacaoRegistroEnum.ATIVO).build();
    Modelo modelo = Modelo.builder().id(10L).marca(marca).nome("Civic").situacao(SituacaoRegistroEnum.ATIVO).build();

    when(corRepository.findById(5L)).thenReturn(Optional.of(cor));
    when(vendaRepository.existsByVeiculoCorIdAndStatus(5L, StatusVendaEnum.ORCAMENTO)).thenReturn(true);
    assertThrows(BusinessException.class, () -> corService.alterarSituacao(5L, "INATIVO"));

    when(marcaRepository.findById(1L)).thenReturn(Optional.of(marca));
    when(vendaRepository.existsByVeiculoMarcaIdAndStatus(1L, StatusVendaEnum.ORCAMENTO)).thenReturn(true);
    assertThrows(BusinessException.class, () -> marcaService.alterarSituacao(1L, "INATIVO"));

    when(modeloRepository.findWithMarcaById(10L)).thenReturn(Optional.of(modelo));
    when(vendaRepository.existsByVeiculoModeloIdAndStatus(10L, StatusVendaEnum.ORCAMENTO)).thenReturn(true);
    assertThrows(BusinessException.class, () -> modeloService.alterarSituacao(10L, "INATIVO"));
  }
}
