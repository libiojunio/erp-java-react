package com.erp.peca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.peca.domain.MarcaPeca;
import com.erp.peca.dto.MarcaPecaFiltroForm;
import com.erp.peca.dto.MarcaPecaRequest;
import com.erp.peca.dto.MarcaPecaResponse;
import com.erp.peca.mapper.MarcaPecaMapeador;
import com.erp.peca.repository.MarcaPecaRepository;
import com.erp.peca.repository.MarcaPecaSpecification;
import com.erp.peca.repository.PecaRepository;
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
public class MarcaPecaService {

  private final MarcaPecaRepository marcaPecaRepository;
  private final PecaRepository pecaRepository;
  private final VendaItemRepository vendaItemRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(MarcaPecaFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = pageable;
    if (filtro != null) {
      paginacao = filtro.toPageable(pageable);
    }

    MarcaPecaMapeador mapeador = new MarcaPecaMapeador(
        MarcaPecaMapeador.ID,
        MarcaPecaMapeador.NOME,
        MarcaPecaMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        marcaPecaRepository.findAll(MarcaPecaSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return marcaPecaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(marca -> OpcaoSelectDto.builder()
            .id(marca.getId().intValue())
            .codigo(String.valueOf(marca.getId()))
            .valor(String.valueOf(marca.getId()))
            .descricao(marca.getNome())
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
  public MarcaPecaResponse buscarPorId(Long id) {
    MarcaPeca marca = marcaPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));
    return MarcaPecaResponse.fromEntity(marca);
  }

  @Transactional
  public MarcaPecaResponse criar(MarcaPecaRequest request) {
    String nomeLimpo = normalizarNome(request.getNome());
    if (marcaPecaRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe uma marca de produto cadastrada com o nome '" + nomeLimpo + "'.");
    }

    MarcaPeca marca = MarcaPeca.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    MarcaPeca salva = marcaPecaRepository.save(marca);
    log.info("Marca de produto cadastrada com sucesso: ID={}, Nome={}", salva.getId(), salva.getNome());
    return MarcaPecaResponse.fromEntity(salva);
  }

  @Transactional
  public MarcaPecaResponse atualizar(Long id, MarcaPecaRequest request) {
    MarcaPeca marca = marcaPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(marca.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String nomeLimpo = normalizarNome(request.getNome());
    if (marcaPecaRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outra marca de produto cadastrada com o nome '" + nomeLimpo + "'.");
    }

    marca.setNome(nomeLimpo);
    MarcaPeca atualizada = marcaPecaRepository.save(marca);
    log.info("Marca de produto atualizada com sucesso: ID={}, Nome={}", atualizada.getId(), atualizada.getNome());
    return MarcaPecaResponse.fromEntity(atualizada);
  }

  @Transactional
  public MarcaPecaResponse alterarSituacao(Long id, String novaSituacao) {
    MarcaPeca marca = marcaPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));

    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacao == null) {
      throw new BusinessException("Situação inválida. Valores permitidos: ATIVO ou INATIVO.");
    }

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByPecaMarcaPecaIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar esta marca de produto pois existe venda/orçamento em andamento para produto vinculado a ela.");
    }

    marca.setSituacao(situacao);
    MarcaPeca atualizada = marcaPecaRepository.save(marca);
    return MarcaPecaResponse.fromEntity(atualizada);
  }

  @Transactional
  public void deletar(Long id) {
    MarcaPeca marca = marcaPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));

    if (pecaRepository.existsByMarcaPecaId(id)) {
      throw new BusinessException("Não é possível excluir esta marca de produto pois existem produtos vinculados a ela. Utilize a inativação.");
    }

    marcaPecaRepository.delete(marca);
  }

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("Nome da marca do produto é obrigatório.");
    }
    return nome.trim();
  }
}
