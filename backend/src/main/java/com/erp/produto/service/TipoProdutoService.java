package com.erp.produto.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.util.ServiceUtils;
import com.erp.produto.domain.TipoProduto;
import com.erp.produto.dto.TipoProdutoFiltroForm;
import com.erp.produto.dto.TipoProdutoRequest;
import com.erp.produto.dto.TipoProdutoResponse;
import com.erp.produto.mapper.TipoProdutoMapeador;
import com.erp.produto.repository.ProdutoRepository;
import com.erp.produto.repository.TipoProdutoRepository;
import com.erp.produto.repository.TipoProdutoSpecification;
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
public class TipoProdutoService {

  private final TipoProdutoRepository tipoProdutoRepository;
  private final ProdutoRepository produtoRepository;
  private final VendaItemRepository vendaItemRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(TipoProdutoFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = ServiceUtils.resolverPageable(filtro, pageable);

    TipoProdutoMapeador mapeador = new TipoProdutoMapeador(
        TipoProdutoMapeador.ID,
        TipoProdutoMapeador.NOME,
        TipoProdutoMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        tipoProdutoRepository.findAll(TipoProdutoSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return tipoProdutoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(tipo -> OpcaoSelectDto.de(tipo.getId(), tipo.getNome()))
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public CadastroSituacaoDadosIniciaisResponse obterDadosIniciais() {
    return CadastroSituacaoDadosIniciaisResponse.comSituacoesPadrao();
  }

  @Transactional(readOnly = true)
  public TipoProdutoResponse buscarPorId(Long id) {
    TipoProduto tipo = tipoProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));
    return TipoProdutoResponse.fromEntity(tipo);
  }

  @Transactional
  public TipoProdutoResponse criar(TipoProdutoRequest request) {
    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do tipo de produto é obrigatório.");
    if (tipoProdutoRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe um tipo de produto cadastrado com o nome '" + nomeLimpo + "'.");
    }

    TipoProduto tipo = TipoProduto.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    TipoProduto salvo = tipoProdutoRepository.save(tipo);
    log.info("Tipo de produto cadastrado com sucesso: ID={}, Nome={}", salvo.getId(), salvo.getNome());
    return TipoProdutoResponse.fromEntity(salvo);
  }

  @Transactional
  public TipoProdutoResponse atualizar(Long id, TipoProdutoRequest request) {
    TipoProduto tipo = tipoProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), tipo.getVersao());

    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do tipo de produto é obrigatório.");
    if (tipoProdutoRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outro tipo de produto cadastrado com o nome '" + nomeLimpo + "'.");
    }

    tipo.setNome(nomeLimpo);
    TipoProduto atualizado = tipoProdutoRepository.save(tipo);
    log.info("Tipo de produto atualizado com sucesso: ID={}, Nome={}", atualizado.getId(), atualizado.getNome());
    return TipoProdutoResponse.fromEntity(atualizado);
  }

  @Transactional
  public TipoProdutoResponse alterarSituacao(Long id, String novaSituacao) {
    TipoProduto tipo = tipoProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));

    SituacaoRegistroEnum situacao = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_TEXTO);

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByProdutoTipoProdutoIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este tipo de produto pois existe venda/orçamento em andamento para produto vinculado a ele.");
    }

    tipo.setSituacao(situacao);
    TipoProduto atualizado = tipoProdutoRepository.save(tipo);
    return TipoProdutoResponse.fromEntity(atualizado);
  }

  @Transactional
  public void deletar(Long id) {
    TipoProduto tipo = tipoProdutoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));

    if (produtoRepository.existsByTipoProdutoId(id)) {
      throw new BusinessException("Não é possível excluir este tipo de produto pois existem produtos vinculados a ele. Utilize a inativação.");
    }

    tipoProdutoRepository.delete(tipo);
  }
}
