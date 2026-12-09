package com.erp.peca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.peca.domain.UnidadeMedida;
import com.erp.peca.dto.UnidadeMedidaFiltroForm;
import com.erp.peca.dto.UnidadeMedidaRequest;
import com.erp.peca.dto.UnidadeMedidaResponse;
import com.erp.peca.mapper.UnidadeMedidaMapeador;
import com.erp.peca.repository.PecaRepository;
import com.erp.peca.repository.UnidadeMedidaRepository;
import com.erp.peca.repository.UnidadeMedidaSpecification;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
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
public class UnidadeMedidaService {

  private final UnidadeMedidaRepository unidadeMedidaRepository;
  private final PecaRepository pecaRepository;
  private final VendaItemRepository vendaItemRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(UnidadeMedidaFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = filtro != null ? filtro.toPageable(pageable) : pageable;

    UnidadeMedidaMapeador mapeador = new UnidadeMedidaMapeador(
        UnidadeMedidaMapeador.ID,
        UnidadeMedidaMapeador.NOME,
        UnidadeMedidaMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        unidadeMedidaRepository.findAll(UnidadeMedidaSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return unidadeMedidaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(un -> OpcaoSelectDto.builder()
            .id(un.getId().intValue())
            .codigo(String.valueOf(un.getId()))
            .valor(String.valueOf(un.getId()))
            .descricao(un.getNome())
            .build())
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public CadastroSituacaoDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoRegistroEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    return CadastroSituacaoDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .build();
  }

  @Transactional(readOnly = true)
  public UnidadeMedidaResponse buscarPorId(Long id) {
    UnidadeMedida un = unidadeMedidaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Unidade de medida não encontrada com ID: " + id));
    return UnidadeMedidaResponse.fromEntity(un);
  }

  @Transactional
  public UnidadeMedidaResponse criar(UnidadeMedidaRequest request) {
    String nomeLimpo = normalizarNome(request.getNome());
    if (unidadeMedidaRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe uma unidade de medida cadastrada com o nome '" + nomeLimpo + "'.");
    }

    UnidadeMedida entidade = UnidadeMedida.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    UnidadeMedida salva = unidadeMedidaRepository.save(entidade);
    return UnidadeMedidaResponse.fromEntity(salva);
  }

  @Transactional
  public UnidadeMedidaResponse atualizar(Long id, UnidadeMedidaRequest request) {
    UnidadeMedida entidade = unidadeMedidaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Unidade de medida não encontrada com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(entidade.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String nomeLimpo = normalizarNome(request.getNome());
    if (unidadeMedidaRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outra unidade de medida cadastrada com o nome '" + nomeLimpo + "'.");
    }

    entidade.setNome(nomeLimpo);
    return UnidadeMedidaResponse.fromEntity(unidadeMedidaRepository.save(entidade));
  }

  @Transactional
  public UnidadeMedidaResponse alterarSituacao(Long id, String novaSituacao) {
    UnidadeMedida entidade = unidadeMedidaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Unidade de medida não encontrada com ID: " + id));

    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacao == null) {
      throw new BusinessException("Situação inválida. Valores permitidos: ATIVO ou INATIVO.");
    }

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByPecaUnidadeMedidaIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar esta unidade de medida pois existe venda/orçamento em andamento para produto vinculado a ela.");
    }

    entidade.setSituacao(situacao);
    return UnidadeMedidaResponse.fromEntity(unidadeMedidaRepository.save(entidade));
  }

  @Transactional
  public void deletar(Long id) {
    UnidadeMedida entidade = unidadeMedidaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Unidade de medida não encontrada com ID: " + id));

    if (pecaRepository.existsByUnidadeMedidaId(id)) {
      throw new BusinessException("Não é possível excluir esta unidade de medida pois existem produtos vinculados a ela. Utilize a inativação.");
    }

    unidadeMedidaRepository.delete(entidade);
  }

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("Nome da unidade de medida é obrigatório.");
    }
    return nome.trim();
  }
}
