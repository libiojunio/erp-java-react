package com.erp.cliente.service;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.ClienteContato;
import com.erp.cliente.dto.ClienteContatoDto;
import com.erp.cliente.repository.ClienteContatoRepository;
import com.erp.cliente.repository.ClienteRepository;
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
public class ClienteContatoService {

  private final ClienteRepository clienteRepository;
  private final ClienteContatoRepository contatoRepository;

  @Transactional(readOnly = true)
  public List<ClienteContatoDto> listar(Long clienteId) {
    buscarClienteDaEmpresaAtiva(clienteId);
    return contatoRepository.findByClienteIdOrderByIdAsc(clienteId).stream()
        .map(ClienteContatoDto::fromEntity)
        .collect(Collectors.toList());
  }

  @Transactional
  public ClienteContatoDto criar(Long clienteId, ClienteContatoDto request) {
    Cliente cliente = buscarClienteDaEmpresaAtiva(clienteId);
    ClienteContato novo = ClienteContato.builder()
        .cliente(cliente)
        .build();
    aplicarCamposValidados(novo, request);

    ClienteContato salvo = contatoRepository.save(novo);
    log.info("Contato ID={} criado para cliente ID={}", salvo.getId(), clienteId);
    return ClienteContatoDto.fromEntity(salvo);
  }

  @Transactional
  public ClienteContatoDto atualizar(Long clienteId, Long contatoId, ClienteContatoDto request) {
    buscarClienteDaEmpresaAtiva(clienteId);
    ClienteContato existente = contatoRepository.findByIdAndClienteId(contatoId, clienteId)
        .orElseThrow(() -> new ResourceNotFoundException("Contato não encontrado com ID: " + contatoId));

    aplicarCamposValidados(existente, request);
    ClienteContato atualizado = contatoRepository.save(existente);
    log.info("Contato ID={} atualizado para cliente ID={}", contatoId, clienteId);
    return ClienteContatoDto.fromEntity(atualizado);
  }

  @Transactional
  public List<ClienteContatoDto> substituirTodos(Long clienteId, List<ClienteContatoDto> requests) {
    Cliente cliente = buscarClienteDaEmpresaAtiva(clienteId);
    List<ClienteContatoDto> lista = requests != null ? requests : List.of();

    List<ClienteContato> atuais = contatoRepository.findByClienteIdOrderByIdAsc(clienteId);
    Map<Long, ClienteContato> atuaisPorId = atuais.stream()
        .collect(Collectors.toMap(ClienteContato::getId, Function.identity()));

    Set<Long> idsMantidos = new HashSet<>();
    List<ClienteContato> paraSalvar = new ArrayList<>();

    for (ClienteContatoDto dto : lista) {
      ClienteContato entity;
      if (dto.getId() != null) {
        entity = atuaisPorId.get(dto.getId());
        if (entity == null) {
          throw new ResourceNotFoundException("Contato não encontrado com ID: " + dto.getId());
        }
        idsMantidos.add(entity.getId());
      } else {
        entity = ClienteContato.builder().cliente(cliente).build();
      }
      aplicarCamposValidados(entity, dto);
      paraSalvar.add(entity);
    }

    List<ClienteContato> paraRemover = atuais.stream()
        .filter(cto -> !idsMantidos.contains(cto.getId()))
        .collect(Collectors.toList());
    if (!paraRemover.isEmpty()) {
      contatoRepository.deleteAll(paraRemover);
      contatoRepository.flush();
    }

    contatoRepository.saveAll(paraSalvar);
    log.info("Contatos atualizados em lote para cliente ID={}: total={}", clienteId, paraSalvar.size());
    return contatoRepository.findByClienteIdOrderByIdAsc(clienteId).stream()
        .map(ClienteContatoDto::fromEntity)
        .collect(Collectors.toList());
  }

  @Transactional
  public void deletar(Long clienteId, Long contatoId) {
    buscarClienteDaEmpresaAtiva(clienteId);
    ClienteContato existente = contatoRepository.findByIdAndClienteId(contatoId, clienteId)
        .orElseThrow(() -> new ResourceNotFoundException("Contato não encontrado com ID: " + contatoId));

    contatoRepository.delete(existente);
    log.info("Contato ID={} excluído do cliente ID={}", contatoId, clienteId);
  }

  private void aplicarCamposValidados(ClienteContato entity, ClienteContatoDto dto) {
    if (dto.getNome() == null || dto.getNome().trim().isEmpty()) {
      throw new BusinessException("Nome do contato é obrigatório.");
    }

    String telefoneLimpo = null;
    if (dto.getTelefone() != null && !dto.getTelefone().trim().isEmpty()) {
      String digitos = dto.getTelefone().replaceAll("\\D", "");
      if (!digitos.isEmpty() && digitos.length() < 10) {
        throw new BusinessException("Telefone do contato deve conter pelo menos 10 dígitos.");
      }
      if (!digitos.isEmpty()) {
        telefoneLimpo = digitos;
      }
    }

    entity.setNome(dto.getNome().trim());
    entity.setCargo(normalizarOpcional(dto.getCargo()));
    entity.setEmail(normalizarOpcional(dto.getEmail()));
    entity.setTelefone(telefoneLimpo);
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
