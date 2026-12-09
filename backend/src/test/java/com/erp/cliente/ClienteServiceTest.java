package com.erp.cliente;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.enums.SituacaoClienteEnum;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.dto.ClienteEnderecoDto;
import com.erp.cliente.dto.ClienteRequest;
import com.erp.cliente.dto.ClienteResponse;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.cliente.service.ClienteService;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.multitenancy.TenantContext;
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

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClienteServiceTest {

  @Mock
  private ClienteRepository clienteRepository;

  @Mock
  private com.erp.arquivo.service.ArquivoService arquivoService;

  @Mock
  private VeiculoRepository veiculoRepository;

  @Mock
  private VendaRepository vendaRepository;

  @InjectMocks
  private ClienteService clienteService;

  @BeforeEach
  void setUp() {
    TenantContext.setTenantId(1L);
  }

  @AfterEach
  void tearDown() {
    TenantContext.clear();
  }

  @Test
  @DisplayName("Deve cadastrar cliente PJ com sucesso quando dados forem válidos")
  void deveCadastrarClientePjComSucesso() {
    ClienteRequest request = ClienteRequest.builder()
        .tipoPessoa("PJ")
        .documento("11.222.333/0001-44") // Note: se precisar de um CNPJ com dígito verificador matemático válido
        .documento("12345678000195")
        .nomeRazaoSocial("CLIENTE TESTE PJ LTDA")
        .nomeFantasia("Cliente Teste")
        .enderecos(List.of(
            ClienteEnderecoDto.builder()
                .tipo("PRINCIPAL")
                .cep("01310100")
                .logradouro("Av Paulista")
                .numero("1000")
                .bairro("Bela Vista")
                .cidade("São Paulo")
                .uf("SP")
                .build()
        ))
        .build();

    when(clienteRepository.existsByEmpresaIdAndDocumento(1L, "12345678000195")).thenReturn(false);
    when(clienteRepository.save(any(Cliente.class))).thenAnswer(invocation -> {
      Cliente c = invocation.getArgument(0);
      c.setId(10L);
      return c;
    });

    ClienteResponse response = clienteService.criar(request);

    assertNotNull(response);
    assertEquals(10L, response.getId());
    assertEquals("CLIENTE TESTE PJ LTDA", response.getNomeRazaoSocial());
    assertEquals("12345678000195", response.getDocumento());
  }

  @Test
  @DisplayName("Deve falhar ao cadastrar cliente PF com CPF inválido")
  void deveFalharClientePfCpfInvalido() {
    ClienteRequest request = ClienteRequest.builder()
        .tipoPessoa("PF")
        .documento("111.111.111-11") // dígitos repetidos inválidos
        .nomeRazaoSocial("Fulano de Tal")
        .build();

    BusinessException ex = assertThrows(BusinessException.class, () -> clienteService.criar(request));
    assertTrue(ex.getMessage().contains("CPF informado é inválido"));
  }

  @Test
  @DisplayName("Deve falhar quando nenhum endereço for marcado como PRINCIPAL")
  void deveFalharQuandoNaoHouverEnderecoPrincipal() {
    ClienteRequest request = ClienteRequest.builder()
        .tipoPessoa("PJ")
        .documento("12345678000195")
        .nomeRazaoSocial("CLIENTE TESTE PJ")
        .enderecos(List.of(
            ClienteEnderecoDto.builder()
                .tipo("COBRANCA")
                .cep("01310100")
                .logradouro("Rua X")
                .numero("10")
                .bairro("Bairro")
                .cidade("SP")
                .uf("SP")
                .build()
        ))
        .build();

    BusinessException ex = assertThrows(BusinessException.class, () -> clienteService.criar(request));
    assertTrue(ex.getMessage().contains("PRINCIPAL"));
  }

  @Test
  @DisplayName("Deve falhar ao tentar cadastrar cliente com documento duplicado na mesma empresa")
  void deveFalharDocumentoDuplicadoNaEmpresa() {
    ClienteRequest request = ClienteRequest.builder()
        .tipoPessoa("PJ")
        .documento("12345678000195")
        .nomeRazaoSocial("EMPRESA DUPLICADA")
        .build();

    when(clienteRepository.existsByEmpresaIdAndDocumento(1L, "12345678000195")).thenReturn(true);

    BusinessException ex = assertThrows(BusinessException.class, () -> clienteService.criar(request));
    assertTrue(ex.getMessage().contains("Já existe um cliente cadastrado com este documento"));
  }

  @Test
  @DisplayName("Deve buscar cliente por ID com seus detalhes")
  void deveBuscarPorIdComDetalhes() {
    Cliente cliente = Cliente.builder()
        .id(1L)
        .empresaId(1L)
        .tipoPessoa(TipoPessoaEnum.PJ)
        .documento("12345678000195")
        .nomeRazaoSocial("CLIENTE COM DETALHES")
        .situacao(SituacaoClienteEnum.ATIVO)
        .build();

    when(clienteRepository.findWithDetailsByIdAndEmpresaId(1L, 1L)).thenReturn(java.util.Optional.of(cliente));

    ClienteResponse response = clienteService.buscarPorId(1L);

    assertNotNull(response);
    assertEquals(1L, response.getId());
    assertEquals("CLIENTE COM DETALHES", response.getNomeRazaoSocial());
  }

  @Test
  @DisplayName("Deve deletar cliente e excluir seu arquivo vinculado logo após na mesma chamada")
  void deveDeletarClienteEArquivoVinculado() {
    Cliente cliente = Cliente.builder()
        .id(1L)
        .empresaId(1L)
        .tipoPessoa(TipoPessoaEnum.PJ)
        .documento("12345678000195")
        .nomeRazaoSocial("CLIENTE COM ARQUIVO")
        .arquivoId(99L)
        .build();

    when(clienteRepository.findByIdAndEmpresaId(1L, 1L)).thenReturn(java.util.Optional.of(cliente));

    clienteService.deletar(1L);

    verify(clienteRepository, times(1)).delete(cliente);
    verify(arquivoService, times(1)).deletar(99L);
  }

  @Test
  @DisplayName("Deve falhar quando telefone informado tiver menos de 10 dígitos")
  void deveFalharQuandoTelefoneTiverMenosDeDezDigitos() {
    ClienteRequest request = ClienteRequest.builder()
        .tipoPessoa("PJ")
        .documento("12345678000195")
        .nomeRazaoSocial("CLIENTE TELEFONE CURTO")
        .telefone("(11) 9999-12")
        .build();

    BusinessException ex = assertThrows(BusinessException.class, () -> clienteService.criar(request));
    assertTrue(ex.getMessage().contains("pelo menos 10 dígitos"));
  }

  @Test
  @DisplayName("Deve cadastrar cliente PF sem CPF e sem número no endereço quando opcionais")
  void deveCadastrarClienteSemDocumentoENumero() {
    ClienteRequest request = ClienteRequest.builder()
        .tipoPessoa("PF")
        .documento(null)
        .nomeRazaoSocial("CLIENTE SEM DOCUMENTO")
        .enderecos(List.of(
            ClienteEnderecoDto.builder()
                .tipo("PRINCIPAL")
                .cep("01310100")
                .logradouro("Av Paulista")
                .numero(null)
                .bairro("Bela Vista")
                .cidade("São Paulo")
                .uf("SP")
                .build()
        ))
        .build();

    when(clienteRepository.save(any(Cliente.class))).thenAnswer(invocation -> {
      Cliente c = invocation.getArgument(0);
      c.setId(20L);
      return c;
    });

    ClienteResponse response = clienteService.criar(request);

    assertNotNull(response);
    assertEquals(20L, response.getId());
    assertNull(response.getDocumento());
    verify(clienteRepository, never()).existsByEmpresaIdAndDocumento(any(), any());
  }

  @Test
  @DisplayName("Deve impedir exclusão de cliente vinculado a veículo ou venda e inativação com orçamento em andamento")
  void deveImpedirExclusaoOuInativacaoQuandoHouverVinculos() {
    Cliente cliente = Cliente.builder()
        .id(30L)
        .empresaId(1L)
        .tipoPessoa(TipoPessoaEnum.PF)
        .nomeRazaoSocial("MARIA SOUZA")
        .situacao(SituacaoClienteEnum.ATIVO)
        .build();

    when(clienteRepository.findByIdAndEmpresaId(30L, 1L)).thenReturn(Optional.of(cliente));
    when(veiculoRepository.existsByClienteId(30L)).thenReturn(true);
    assertThrows(BusinessException.class, () -> clienteService.deletar(30L));
    verify(clienteRepository, never()).delete(any(Cliente.class));

    when(veiculoRepository.existsByClienteId(30L)).thenReturn(false);
    when(vendaRepository.existsByClienteId(30L)).thenReturn(true);
    assertThrows(BusinessException.class, () -> clienteService.deletar(30L));
    verify(clienteRepository, never()).delete(any(Cliente.class));

    when(vendaRepository.existsByClienteIdAndStatus(30L, StatusVendaEnum.ORCAMENTO)).thenReturn(true);
    assertThrows(BusinessException.class, () -> clienteService.alterarSituacao(30L, "INATIVO"));
    verify(clienteRepository, never()).save(any(Cliente.class));
  }
}
