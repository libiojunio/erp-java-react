package com.erp.cliente.service;

import com.erp.arquivo.dto.ArquivoDto;
import com.erp.arquivo.service.ArquivoService;
import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.enums.SituacaoClienteEnum;
import com.erp.cliente.domain.enums.TipoContatoEnum;
import com.erp.cliente.domain.enums.TipoEnderecoEnum;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.dto.*;
import com.erp.cliente.mapper.ClienteMapeador;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.cliente.repository.ClienteSpecification;
import com.erp.cliente.validation.ClienteValidador;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.comum.util.ServiceUtils;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClienteService {

  private final ClienteRepository clienteRepository;
  private final ArquivoService arquivoService;
  private final VeiculoRepository veiculoRepository;
  private final VendaRepository vendaRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(ClienteFiltroForm filtroForm, Pageable pageable) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    ClienteFiltroForm filtro = filtroForm != null ? filtroForm : new ClienteFiltroForm();
    Pageable resolvedPageable = filtroForm != null ? filtro.toPageable(pageable) : pageable;

    log.debug("Pesquisando clientes da empresa ID {} com filtros: {}", empresaId, filtro);

    ClienteMapeador mapeador = new ClienteMapeador(
        ClienteMapeador.ID,
        ClienteMapeador.TIPO_PESSOA,
        ClienteMapeador.DOCUMENTO,
        ClienteMapeador.NOME_RAZAO_SOCIAL,
        ClienteMapeador.SITUACAO
    );
    return mapeador.mapearPagina(
        clienteRepository.findAll(ClienteSpecification.comFiltros(empresaId, filtro), resolvedPageable)
    );
  }

  @Transactional(readOnly = true)
  public List<Map<String, Object>> buscarPorNome(String termo, Integer limite) {
    if (termo == null || termo.trim().length() < 3) {
      return List.of();
    }
    int limiteEfetivo = (limite != null && limite > 0 && limite < 50) ? limite : 50;
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    String termoNormalizado = termo.trim();
    String termoLimpo = termoNormalizado.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
    List<Cliente> encontrados = clienteRepository.buscarAtivosPorNome(
        empresaId,
        SituacaoClienteEnum.ATIVO,
        termoNormalizado,
        termoLimpo,
        PageRequest.of(0, limiteEfetivo)
    );

    ClienteMapeador mapeador = new ClienteMapeador(
        ClienteMapeador.ID,
        ClienteMapeador.TIPO_PESSOA,
        ClienteMapeador.DOCUMENTO,
        ClienteMapeador.NOME_RAZAO_SOCIAL
    );
    return mapeador.mapearLista(encontrados);
  }

  @Transactional(readOnly = true)
  public List<ClienteResponse> listarTodos() {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    return clienteRepository.findByEmpresaIdOrderByIdDesc(empresaId).stream()
        .map(this::carregarResponse)
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public ClienteResponse buscarPorId(Long id) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Cliente cliente = clienteRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

    return carregarResponse(cliente);
  }

  @Transactional
  public ClienteResponse criar(ClienteRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    ClienteValidador.validarDadosCliente(request, null, empresaId, clienteRepository);

    TipoPessoaEnum tipoPessoaEnum = TipoPessoaEnum.fromValor(request.getTipoPessoa());
    String docLimpo = ClienteValidador.normalizarDocumento(request.getDocumento(), tipoPessoaEnum);

    Cliente cliente = Cliente.builder()
        .empresaId(empresaId)
        .tipoPessoa(tipoPessoaEnum)
        .documento(docLimpo.isEmpty() ? null : docLimpo)
        .nomeRazaoSocial(request.getNomeRazaoSocial().trim())
        .nomeFantasia(ServiceUtils.normalizarTextoOpcional(request.getNomeFantasia()))
        .inscricaoEstadual(ServiceUtils.normalizarTextoOpcional(request.getInscricaoEstadual()))
        .dataNascimento(request.getDataNascimento())
        .email(ServiceUtils.normalizarTextoOpcional(request.getEmail()))
        .telefone(limparDigitosMantendoVazio(request.getTelefone()))
        .arquivoId(request.getArquivoId())
        .situacao(SituacaoClienteEnum.ATIVO)
        .build();

    adicionarEnderecosEContatos(cliente, request);

    Cliente salvo = clienteRepository.save(cliente);
    log.info("Cliente criado com sucesso: ID={}, Nome={}, EmpresaID={}", salvo.getId(), salvo.getNomeRazaoSocial(), empresaId);
    return carregarResponse(salvo);
  }

  @Transactional
  public ClienteResponse atualizar(Long id, ClienteRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Cliente cliente = clienteRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

    ClienteValidador.validarDadosCliente(request, id, empresaId, clienteRepository);
    ServiceUtils.validarVersao(request.getVersao(), cliente.getVersao());

    TipoPessoaEnum tipoPessoaEnum = TipoPessoaEnum.fromValor(request.getTipoPessoa());
    String docLimpo = ClienteValidador.normalizarDocumento(request.getDocumento(), tipoPessoaEnum);

    cliente.setTipoPessoa(tipoPessoaEnum);
    cliente.setDocumento(docLimpo.isEmpty() ? null : docLimpo);
    cliente.setNomeRazaoSocial(request.getNomeRazaoSocial().trim());
    cliente.setNomeFantasia(ServiceUtils.normalizarTextoOpcional(request.getNomeFantasia()));
    cliente.setInscricaoEstadual(ServiceUtils.normalizarTextoOpcional(request.getInscricaoEstadual()));
    cliente.setDataNascimento(request.getDataNascimento());
    cliente.setEmail(ServiceUtils.normalizarTextoOpcional(request.getEmail()));
    cliente.setTelefone(limparDigitosMantendoVazio(request.getTelefone()));

    Long arquivoAntigoId = cliente.getArquivoId();
    cliente.setArquivoId(request.getArquivoId());
    removerArquivoSubstituido(arquivoAntigoId, request.getArquivoId());

    if (request.getEnderecos() != null) {
      cliente.getEnderecos().clear();
      for (ClienteEnderecoDto endDto : request.getEnderecos()) {
        cliente.adicionarEndereco(endDto.toEntity());
      }
    }

    if (request.getContatos() != null) {
      cliente.getContatos().clear();
      for (ClienteContatoDto ctoDto : request.getContatos()) {
        cliente.adicionarContato(ctoDto.toEntity());
      }
    }

    Cliente atualizado = clienteRepository.save(cliente);
    log.info("Cliente atualizado com sucesso: ID={}, EmpresaID={}", atualizado.getId(), empresaId);
    return carregarResponse(atualizado);
  }

  @Transactional
  public ClienteResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoClienteEnum situacaoEnum = SituacaoClienteEnum.fromValor(novaSituacao);
    if (situacaoEnum == null) {
      throw new BusinessException("A situação deve ser ATIVO (1) ou INATIVO (2)");
    }

    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Cliente cliente = clienteRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

    if (SituacaoClienteEnum.INATIVO.equals(situacaoEnum)
        && vendaRepository.existsByClienteIdAndStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este cliente pois existe venda/orçamento em andamento vinculado a ele.");
    }

    cliente.setSituacao(situacaoEnum);
    Cliente salvo = clienteRepository.save(cliente);
    log.info("Situação do cliente ID={} alterada para: {}", id, salvo.getSituacao());
    return carregarResponse(salvo);
  }

  @Transactional
  public void deletar(Long id) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Cliente cliente = clienteRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

    if (veiculoRepository.existsByClienteId(id)) {
      throw new BusinessException("Não é possível excluir este cliente pois existem veículos vinculados a ele. Utilize a inativação.");
    }
    if (vendaRepository.existsByClienteId(id)) {
      throw new BusinessException("Não é possível excluir este cliente pois existem vendas/orçamentos vinculados a ele. Utilize a inativação.");
    }

    Long arquivoId = cliente.getArquivoId();
    cliente.setArquivoId(null);
    clienteRepository.delete(cliente);
    log.info("Cliente ID={} da empresa ID={} excluído com sucesso", id, empresaId);

    if (arquivoId != null) {
      arquivoService.deletar(arquivoId);
      log.info("Arquivo vinculado ID={} excluído após a remoção do cliente", arquivoId);
    }
  }

  @Transactional(readOnly = true)
  public ClienteDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoClienteEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    List<OpcaoSelectDto> tiposPessoa = Arrays.stream(TipoPessoaEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    List<OpcaoSelectDto> tiposEndereco = Arrays.stream(TipoEnderecoEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    List<OpcaoSelectDto> tiposContato = Arrays.stream(TipoContatoEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    return ClienteDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .tiposPessoa(tiposPessoa)
        .tiposEndereco(tiposEndereco)
        .tiposContato(tiposContato)
        .build();
  }

  private void adicionarEnderecosEContatos(Cliente cliente, ClienteRequest request) {
    if (request.getEnderecos() != null) {
      for (ClienteEnderecoDto endDto : request.getEnderecos()) {
        cliente.adicionarEndereco(endDto.toEntity());
      }
    }
    if (request.getContatos() != null) {
      for (ClienteContatoDto ctoDto : request.getContatos()) {
        cliente.adicionarContato(ctoDto.toEntity());
      }
    }
  }

  private void removerArquivoSubstituido(Long arquivoAntigoId, Long novoArquivoId) {
    if (arquivoAntigoId == null) {
      return;
    }
    if (novoArquivoId == null || !arquivoAntigoId.equals(novoArquivoId)) {
      try {
        arquivoService.deletar(arquivoAntigoId);
      } catch (Exception e) {
        log.warn("Não foi possível excluir arquivo antigo ID {}: {}", arquivoAntigoId, e.getMessage());
      }
    }
  }

  private String limparDigitosMantendoVazio(String valor) {
    return valor != null ? valor.replaceAll("\\D", "") : null;
  }

  private ClienteResponse carregarResponse(Cliente cliente) {
    if (cliente == null) {
      return null;
    }
    ArquivoDto arquivoDto = null;
    if (cliente.getArquivoId() != null) {
      try {
        arquivoDto = arquivoService.buscarDtoPorId(cliente.getArquivoId());
      } catch (Exception e) {
        log.warn("Arquivo ID {} não encontrado para cliente ID {}", cliente.getArquivoId(), cliente.getId());
      }
    }
    return ClienteResponse.fromEntity(cliente, arquivoDto);
  }
}
