package com.erp.cliente.service;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.ClienteEndereco;
import com.erp.cliente.domain.enums.TipoEnderecoEnum;
import com.erp.cliente.dto.ClienteEnderecoDto;
import com.erp.cliente.repository.ClienteEnderecoRepository;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.domain.enums.UfEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClienteEnderecoService {

  private final ClienteRepository clienteRepository;
  private final ClienteEnderecoRepository enderecoRepository;

  @Transactional(readOnly = true)
  public List<ClienteEnderecoDto> listar(Long clienteId) {
    buscarClienteDaEmpresaAtiva(clienteId);
    return enderecoRepository.findByClienteIdOrderByIdAsc(clienteId).stream()
        .map(ClienteEnderecoDto::fromEntity)
        .collect(Collectors.toList());
  }

  @Transactional
  public ClienteEnderecoDto criar(Long clienteId, ClienteEnderecoDto request) {
    Cliente cliente = buscarClienteDaEmpresaAtiva(clienteId);
    ClienteEndereco novo = ClienteEndereco.builder()
        .cliente(cliente)
        .build();
    aplicarCamposValidados(novo, request);

    ClienteEndereco salvo = enderecoRepository.save(novo);
    log.info("Endereço ID={} criado para cliente ID={}", salvo.getId(), clienteId);
    return ClienteEnderecoDto.fromEntity(salvo);
  }

  @Transactional
  public ClienteEnderecoDto atualizar(Long clienteId, Long enderecoId, ClienteEnderecoDto request) {
    buscarClienteDaEmpresaAtiva(clienteId);
    ClienteEndereco existente = enderecoRepository.findByIdAndClienteId(enderecoId, clienteId)
        .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado com ID: " + enderecoId));

    aplicarCamposValidados(existente, request);
    ClienteEndereco atualizado = enderecoRepository.save(existente);
    log.info("Endereço ID={} atualizado para cliente ID={}", enderecoId, clienteId);
    return ClienteEnderecoDto.fromEntity(atualizado);
  }

  @Transactional
  public List<ClienteEnderecoDto> substituirTodos(Long clienteId, List<ClienteEnderecoDto> requests) {
    Cliente cliente = buscarClienteDaEmpresaAtiva(clienteId);
    List<ClienteEnderecoDto> lista = requests != null ? requests : List.of();

    if (!lista.isEmpty()) {
      long principais = lista.stream()
          .filter(e -> TipoEnderecoEnum.PRINCIPAL.equals(TipoEnderecoEnum.fromValor(e.getTipo())))
          .count();
      if (principais == 0) {
        throw new BusinessException("É obrigatório informar ao menos um endereço com o tipo 'PRINCIPAL'.");
      }
    }

    List<ClienteEndereco> atuais = enderecoRepository.findByClienteIdOrderByIdAsc(clienteId);
    Map<Long, ClienteEndereco> atuaisPorId = atuais.stream()
        .collect(Collectors.toMap(ClienteEndereco::getId, Function.identity()));

    Set<Long> idsMantidos = new HashSet<>();
    List<ClienteEndereco> paraSalvar = new ArrayList<>();

    for (ClienteEnderecoDto dto : lista) {
      ClienteEndereco entity;
      if (dto.getId() != null) {
        entity = atuaisPorId.get(dto.getId());
        if (entity == null) {
          throw new ResourceNotFoundException("Endereço não encontrado com ID: " + dto.getId());
        }
        idsMantidos.add(entity.getId());
      } else {
        entity = ClienteEndereco.builder().cliente(cliente).build();
      }
      aplicarCamposValidados(entity, dto);
      paraSalvar.add(entity);
    }

    List<ClienteEndereco> paraRemover = atuais.stream()
        .filter(end -> !idsMantidos.contains(end.getId()))
        .collect(Collectors.toList());
    if (!paraRemover.isEmpty()) {
      enderecoRepository.deleteAll(paraRemover);
      enderecoRepository.flush();
    }

    enderecoRepository.saveAll(paraSalvar);
    log.info("Endereços atualizados em lote para cliente ID={}: total={}", clienteId, paraSalvar.size());
    return enderecoRepository.findByClienteIdOrderByIdAsc(clienteId).stream()
        .map(ClienteEnderecoDto::fromEntity)
        .collect(Collectors.toList());
  }

  @Transactional
  public void deletar(Long clienteId, Long enderecoId) {
    buscarClienteDaEmpresaAtiva(clienteId);
    ClienteEndereco existente = enderecoRepository.findByIdAndClienteId(enderecoId, clienteId)
        .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado com ID: " + enderecoId));

    enderecoRepository.delete(existente);
    log.info("Endereço ID={} excluído do cliente ID={}", enderecoId, clienteId);
  }

  private void aplicarCamposValidados(ClienteEndereco entity, ClienteEnderecoDto dto) {
    TipoEnderecoEnum tipo = TipoEnderecoEnum.fromValor(dto.getTipo());
    if (tipo == null) {
      throw new BusinessException("Tipo de endereço inválido.");
    }

    String cepLimpo = dto.getCep() != null ? dto.getCep().replaceAll("\\D", "") : "";
    if (cepLimpo.length() != 8) {
      throw new BusinessException("CEP deve conter exatamente 8 dígitos.");
    }

    UfEnum ufEnum = UfEnum.fromValor(dto.getUf());
    if (ufEnum == null) {
      throw new BusinessException("UF informada é inválida.");
    }

    entity.setTipo(tipo);
    entity.setCep(cepLimpo);
    entity.setLogradouro(normalizarObrigatorio(dto.getLogradouro(), "Logradouro é obrigatório."));
    entity.setNumero(normalizarOpcional(dto.getNumero()));
    entity.setComplemento(normalizarOpcional(dto.getComplemento()));
    entity.setBairro(normalizarObrigatorio(dto.getBairro(), "Bairro é obrigatório."));
    entity.setCidade(normalizarObrigatorio(dto.getCidade(), "Cidade é obrigatória."));
    entity.setUf(ufEnum);
  }

  private String normalizarObrigatorio(String valor, String mensagemErro) {
    if (valor == null || valor.trim().isEmpty()) {
      throw new BusinessException(mensagemErro);
    }
    return valor.trim();
  }

  private String normalizarOpcional(String valor) {
    if (valor == null || valor.trim().isEmpty()) {
      return null;
    }
    return valor.trim();
  }

  private Cliente buscarClienteDaEmpresaAtiva(Long clienteId) {
    Long empresaId = TenantContext.getTenantId();
    if (empresaId == null) {
      throw new BusinessException("Nenhuma empresa ativa identificada na sessão");
    }
    return clienteRepository.findByIdAndEmpresaId(clienteId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + clienteId));
  }
}
