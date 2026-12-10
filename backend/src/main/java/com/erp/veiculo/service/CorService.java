package com.erp.veiculo.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.util.ServiceUtils;
import com.erp.veiculo.domain.Cor;
import com.erp.veiculo.dto.CorFiltroForm;
import com.erp.veiculo.dto.CorRequest;
import com.erp.veiculo.dto.CorResponse;
import com.erp.veiculo.mapper.CorMapeador;
import com.erp.veiculo.repository.CorRepository;
import com.erp.veiculo.repository.CorSpecification;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CorService {

  private final CorRepository corRepository;
  private final VeiculoRepository veiculoRepository;
  private final VendaRepository vendaRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(CorFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = ServiceUtils.resolverPageable(filtro, pageable);

    CorMapeador mapeador = new CorMapeador(
        CorMapeador.ID,
        CorMapeador.NOME,
        CorMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        corRepository.findAll(CorSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarCores() {
    return corRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(cor -> OpcaoSelectDto.de(cor.getId(), cor.getNome()))
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public CadastroSituacaoDadosIniciaisResponse obterDadosIniciais() {
    return CadastroSituacaoDadosIniciaisResponse.comSituacoesPadrao();
  }

  @Transactional(readOnly = true)
  public CorResponse buscarPorId(Long id) {
    Cor cor = corRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Cor não encontrada com ID: " + id));
    return CorResponse.fromEntity(cor);
  }

  @Transactional
  public CorResponse criar(CorRequest request) {
    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "O nome da cor é obrigatório.");
    if (corRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe uma cor cadastrada com o nome '" + nomeLimpo + "'.");
    }

    Cor cor = Cor.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    Cor salva = corRepository.save(cor);
    log.info("Cor cadastrada com sucesso: ID={}, Nome={}", salva.getId(), salva.getNome());
    return CorResponse.fromEntity(salva);
  }

  @Transactional
  public CorResponse atualizar(Long id, CorRequest request) {
    Cor cor = corRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Cor não encontrada com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), cor.getVersao());

    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "O nome da cor é obrigatório.");
    if (corRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outra cor cadastrada com o nome '" + nomeLimpo + "'.");
    }

    cor.setNome(nomeLimpo);
    Cor atualizada = corRepository.save(cor);
    log.info("Cor atualizada com sucesso: ID={}, Nome={}", atualizada.getId(), atualizada.getNome());
    return CorResponse.fromEntity(atualizada);
  }

  @Transactional
  public CorResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoRegistroEnum situacaoEnum = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_PADRAO);

    Cor cor = corRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Cor não encontrada com ID: " + id));

    if (SituacaoRegistroEnum.INATIVO.equals(situacaoEnum)
        && vendaRepository.existsByVeiculoCorIdAndStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar esta cor pois existe venda/orçamento em andamento para veículo vinculado a ela.");
    }

    cor.setSituacao(situacaoEnum);
    Cor salva = corRepository.save(cor);
    log.info("Situação da cor ID={} alterada para: {}", id, salva.getSituacao());
    return CorResponse.fromEntity(salva);
  }

  @Transactional
  public void deletar(Long id) {
    Cor cor = corRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Cor não encontrada com ID: " + id));

    if (veiculoRepository.existsByCorId(id)) {
      throw new BusinessException("Não é possível excluir esta cor pois existem veículos vinculados a ela.");
    }

    corRepository.delete(cor);
    log.info("Cor ID={} excluída com sucesso", id);
  }
}
