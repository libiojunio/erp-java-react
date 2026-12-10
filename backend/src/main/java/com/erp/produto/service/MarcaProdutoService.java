package com.erp.produto.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.util.ServiceUtils;
import com.erp.produto.domain.MarcaProduto;
import com.erp.produto.dto.MarcaProdutoFiltroForm;
import com.erp.produto.dto.MarcaProdutoRequest;
import com.erp.produto.dto.MarcaProdutoResponse;
import com.erp.produto.mapper.MarcaProdutoMapeador;
import com.erp.produto.repository.MarcaProdutoRepository;
import com.erp.produto.repository.MarcaProdutoSpecification;
import com.erp.produto.repository.ProdutoRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaItemRepository;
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
public class MarcaProdutoService {

  private final MarcaProdutoRepository marcaProdutoRepository;
  private final ProdutoRepository produtoRepository;
  private final VendaItemRepository vendaItemRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(MarcaProdutoFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = ServiceUtils.resolverPageable(filtro, pageable);

    MarcaProdutoMapeador mapeador = new MarcaProdutoMapeador(
        MarcaProdutoMapeador.ID,
        MarcaProdutoMapeador.NOME,
        MarcaProdutoMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        marcaProdutoRepository.findAll(MarcaProdutoSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return marcaProdutoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(marca -> OpcaoSelectDto.de(marca.getId(), marca.getNome()))
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public CadastroSituacaoDadosIniciaisResponse obterDadosIniciais() {
    return CadastroSituacaoDadosIniciaisResponse.comSituacoesPadrao();
  }

  @Transactional(readOnly = true)
  public MarcaProdutoResponse buscarPorId(Long id) {
    MarcaProduto marca = marcaProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));
    return MarcaProdutoResponse.fromEntity(marca);
  }

  @Transactional
  public MarcaProdutoResponse criar(MarcaProdutoRequest request) {
    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome da marca do produto é obrigatório.");
    if (marcaProdutoRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe uma marca de produto cadastrada com o nome '" + nomeLimpo + "'.");
    }

    MarcaProduto marca = MarcaProduto.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    MarcaProduto salva = marcaProdutoRepository.save(marca);
    log.info("Marca de produto cadastrada com sucesso: ID={}, Nome={}", salva.getId(), salva.getNome());
    return MarcaProdutoResponse.fromEntity(salva);
  }

  @Transactional
  public MarcaProdutoResponse atualizar(Long id, MarcaProdutoRequest request) {
    MarcaProduto marca = marcaProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), marca.getVersao());

    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome da marca do produto é obrigatório.");
    if (marcaProdutoRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outra marca de produto cadastrada com o nome '" + nomeLimpo + "'.");
    }

    marca.setNome(nomeLimpo);
    MarcaProduto atualizada = marcaProdutoRepository.save(marca);
    log.info("Marca de produto atualizada com sucesso: ID={}, Nome={}", atualizada.getId(), atualizada.getNome());
    return MarcaProdutoResponse.fromEntity(atualizada);
  }

  @Transactional
  public MarcaProdutoResponse alterarSituacao(Long id, String novaSituacao) {
    MarcaProduto marca = marcaProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));

    SituacaoRegistroEnum situacao = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_TEXTO);

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByProdutoMarcaProdutoIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar esta marca de produto pois existe venda/orçamento em andamento para produto vinculado a ela.");
    }

    marca.setSituacao(situacao);
    MarcaProduto atualizada = marcaProdutoRepository.save(marca);
    return MarcaProdutoResponse.fromEntity(atualizada);
  }

  @Transactional
  public void deletar(Long id) {
    MarcaProduto marca = marcaProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Marca de produto não encontrada com ID: " + id));

    if (produtoRepository.existsByMarcaProdutoId(id)) {
      throw new BusinessException("Não é possível excluir esta marca de produto pois existem produtos vinculados a ela. Utilize a inativação.");
    }

    marcaProdutoRepository.delete(marca);
  }
}
