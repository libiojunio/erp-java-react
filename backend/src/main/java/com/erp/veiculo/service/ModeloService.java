package com.erp.veiculo.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.veiculo.domain.Marca;
import com.erp.veiculo.domain.Modelo;
import com.erp.veiculo.dto.ModeloFiltroForm;
import com.erp.veiculo.dto.ModeloRequest;
import com.erp.veiculo.dto.ModeloResponse;
import com.erp.veiculo.mapper.ModeloMapeador;
import com.erp.veiculo.repository.MarcaRepository;
import com.erp.veiculo.repository.ModeloRepository;
import com.erp.veiculo.repository.ModeloSpecification;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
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
public class ModeloService {

  private final ModeloRepository modeloRepository;
  private final MarcaRepository marcaRepository;
  private final VeiculoRepository veiculoRepository;
  private final VendaRepository vendaRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(ModeloFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = pageable;
    if (filtro != null) {
      paginacao = filtro.toPageable(pageable);
    }

    ModeloMapeador mapeador = new ModeloMapeador(
        ModeloMapeador.ID,
        ModeloMapeador.MARCA_NOME,
        ModeloMapeador.NOME,
        ModeloMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        modeloRepository.findAll(ModeloSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarModelos(Long marcaId, List<Long> marcaIds) {
    List<Modelo> modelos;
    boolean semMarca = marcaId == null && (marcaIds == null || marcaIds.isEmpty());

    if (semMarca) {
      modelos = modeloRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO);
    } else if (marcaId != null) {
      modelos = modeloRepository.findByMarcaIdAndSituacaoOrderByNomeAsc(marcaId, SituacaoRegistroEnum.ATIVO);
    } else {
      modelos = modeloRepository.findByMarcaIdInAndSituacaoOrderByNomeAsc(marcaIds, SituacaoRegistroEnum.ATIVO);
    }

    return modelos.stream()
        .map(modelo -> {
          String descricao = modelo.getNome();
          if (semMarca && modelo.getMarca() != null) {
            descricao = modelo.getNome() + " (" + modelo.getMarca().getNome() + ")";
          }
          String codigoMarca = null;
          if (modelo.getMarca() != null) {
            codigoMarca = String.valueOf(modelo.getMarca().getId());
          }
          return OpcaoSelectDto.builder()
              .id(modelo.getId().intValue())
              .codigo(codigoMarca)
              .valor(String.valueOf(modelo.getId()))
              .descricao(descricao)
              .build();
        })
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
  public ModeloResponse buscarPorId(Long id) {
    Modelo modelo = modeloRepository.findWithMarcaById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Modelo não encontrado com ID: " + id));
    return ModeloResponse.fromEntity(modelo);
  }

  @Transactional
  public ModeloResponse criar(ModeloRequest request) {
    Marca marca = marcaRepository.findById(request.getMarcaId())
        .orElseThrow(() -> new BusinessException("Marca não encontrada com ID: " + request.getMarcaId()));
    String nomeLimpo = normalizarNome(request.getNome());

    if (modeloRepository.existsByMarcaIdAndNomeIgnoreCase(marca.getId(), nomeLimpo)) {
      throw new BusinessException("Já existe um modelo '" + nomeLimpo + "' cadastrado para a marca " + marca.getNome() + ".");
    }

    Modelo modelo = Modelo.builder()
        .marca(marca)
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    Modelo salvo = modeloRepository.save(modelo);
    log.info("Modelo cadastrado com sucesso: ID={}, Nome={}, MarcaID={}", salvo.getId(), salvo.getNome(), marca.getId());
    return ModeloResponse.fromEntity(salvo);
  }

  @Transactional
  public ModeloResponse atualizar(Long id, ModeloRequest request) {
    Modelo modelo = modeloRepository.findWithMarcaById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Modelo não encontrado com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(modelo.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    Marca marca = marcaRepository.findById(request.getMarcaId())
        .orElseThrow(() -> new BusinessException("Marca não encontrada com ID: " + request.getMarcaId()));
    String nomeLimpo = normalizarNome(request.getNome());

    if (modeloRepository.existsByMarcaIdAndNomeIgnoreCaseAndIdNot(marca.getId(), nomeLimpo, id)) {
      throw new BusinessException("Já existe outro modelo '" + nomeLimpo + "' cadastrado para a marca " + marca.getNome() + ".");
    }

    modelo.setMarca(marca);
    modelo.setNome(nomeLimpo);
    Modelo atualizado = modeloRepository.save(modelo);
    log.info("Modelo atualizado com sucesso: ID={}, Nome={}, MarcaID={}", atualizado.getId(), atualizado.getNome(), marca.getId());
    return ModeloResponse.fromEntity(atualizado);
  }

  @Transactional
  public ModeloResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoRegistroEnum situacaoEnum = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacaoEnum == null) {
      throw new BusinessException("A situação deve ser ATIVO (1) ou INATIVO (2)");
    }

    Modelo modelo = modeloRepository.findWithMarcaById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Modelo não encontrado com ID: " + id));

    if (SituacaoRegistroEnum.INATIVO.equals(situacaoEnum)
        && vendaRepository.existsByVeiculoModeloIdAndStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este modelo pois existe venda/orçamento em andamento para veículo vinculado a ele.");
    }

    modelo.setSituacao(situacaoEnum);
    Modelo salvo = modeloRepository.save(modelo);
    log.info("Situação do modelo ID={} alterada para: {}", id, salvo.getSituacao());
    return ModeloResponse.fromEntity(salvo);
  }

  @Transactional
  public void deletar(Long id) {
    Modelo modelo = modeloRepository.findWithMarcaById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Modelo não encontrado com ID: " + id));

    if (veiculoRepository.existsByModeloId(id)) {
      throw new BusinessException("Não é possível excluir este modelo pois existem veículos vinculados a ele.");
    }

    modeloRepository.delete(modelo);
    log.info("Modelo ID={} excluído com sucesso", id);
  }

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("O nome do modelo é obrigatório.");
    }
    return nome.trim();
  }
}
