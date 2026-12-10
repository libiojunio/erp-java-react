package com.erp.veiculo.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.util.ServiceUtils;
import com.erp.veiculo.domain.Marca;
import com.erp.veiculo.dto.MarcaFiltroForm;
import com.erp.veiculo.dto.MarcaRequest;
import com.erp.veiculo.dto.MarcaResponse;
import com.erp.veiculo.mapper.MarcaMapeador;
import com.erp.veiculo.repository.MarcaRepository;
import com.erp.veiculo.repository.MarcaSpecification;
import com.erp.veiculo.repository.ModeloRepository;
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
public class MarcaService {

  private final MarcaRepository marcaRepository;
  private final ModeloRepository modeloRepository;
  private final VeiculoRepository veiculoRepository;
  private final VendaRepository vendaRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(MarcaFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = ServiceUtils.resolverPageable(filtro, pageable);

    MarcaMapeador mapeador = new MarcaMapeador(
        MarcaMapeador.ID,
        MarcaMapeador.NOME,
        MarcaMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        marcaRepository.findAll(MarcaSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarMarcas() {
    return marcaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(marca -> OpcaoSelectDto.de(marca.getId(), marca.getNome()))
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public CadastroSituacaoDadosIniciaisResponse obterDadosIniciais() {
    return CadastroSituacaoDadosIniciaisResponse.comSituacoesPadrao();
  }

  @Transactional(readOnly = true)
  public MarcaResponse buscarPorId(Long id) {
    Marca marca = marcaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca não encontrada com ID: " + id));
    return MarcaResponse.fromEntity(marca);
  }

  @Transactional
  public MarcaResponse criar(MarcaRequest request) {
    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "O nome da marca é obrigatório.");
    if (marcaRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe uma marca cadastrada com o nome '" + nomeLimpo + "'.");
    }

    Marca marca = Marca.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    Marca salva = marcaRepository.save(marca);
    log.info("Marca cadastrada com sucesso: ID={}, Nome={}", salva.getId(), salva.getNome());
    return MarcaResponse.fromEntity(salva);
  }

  @Transactional
  public MarcaResponse atualizar(Long id, MarcaRequest request) {
    Marca marca = marcaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca não encontrada com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), marca.getVersao());

    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "O nome da marca é obrigatório.");
    if (marcaRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outra marca cadastrada com o nome '" + nomeLimpo + "'.");
    }

    marca.setNome(nomeLimpo);
    Marca atualizada = marcaRepository.save(marca);
    log.info("Marca atualizada com sucesso: ID={}, Nome={}", atualizada.getId(), atualizada.getNome());
    return MarcaResponse.fromEntity(atualizada);
  }

  @Transactional
  public MarcaResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoRegistroEnum situacaoEnum = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_PADRAO);

    Marca marca = marcaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca não encontrada com ID: " + id));

    if (SituacaoRegistroEnum.INATIVO.equals(situacaoEnum)
        && vendaRepository.existsByVeiculoMarcaIdAndStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar esta marca pois existe venda/orçamento em andamento para veículo vinculado a ela.");
    }

    marca.setSituacao(situacaoEnum);
    Marca salva = marcaRepository.save(marca);
    log.info("Situação da marca ID={} alterada para: {}", id, salva.getSituacao());
    return MarcaResponse.fromEntity(salva);
  }

  @Transactional
  public void deletar(Long id) {
    Marca marca = marcaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca não encontrada com ID: " + id));

    if (modeloRepository.existsByMarcaId(id)) {
      throw new BusinessException("Não é possível excluir esta marca pois existem modelos vinculados a ela.");
    }
    if (veiculoRepository.existsByMarcaId(id)) {
      throw new BusinessException("Não é possível excluir esta marca pois existem veículos vinculados a ela.");
    }

    marcaRepository.delete(marca);
    log.info("Marca ID={} excluída com sucesso", id);
  }
}
