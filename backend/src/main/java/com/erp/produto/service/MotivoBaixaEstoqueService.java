package com.erp.produto.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.util.ServiceUtils;
import com.erp.produto.domain.MotivoBaixaEstoque;
import com.erp.produto.dto.MotivoBaixaEstoqueFiltroForm;
import com.erp.produto.dto.MotivoBaixaEstoqueRequest;
import com.erp.produto.dto.MotivoBaixaEstoqueResponse;
import com.erp.produto.mapper.MotivoBaixaEstoqueMapeador;
import com.erp.produto.repository.MotivoBaixaEstoqueRepository;
import com.erp.produto.repository.MotivoBaixaEstoqueSpecification;
import com.erp.produto.repository.ProdutoMovimentacaoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MotivoBaixaEstoqueService {

  private final MotivoBaixaEstoqueRepository motivoRepository;
  private final ProdutoMovimentacaoRepository movimentacaoRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(MotivoBaixaEstoqueFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = ServiceUtils.resolverPageable(filtro, pageable);

    MotivoBaixaEstoqueMapeador mapeador = new MotivoBaixaEstoqueMapeador(
        MotivoBaixaEstoqueMapeador.ID,
        MotivoBaixaEstoqueMapeador.NOME,
        MotivoBaixaEstoqueMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        motivoRepository.findAll(MotivoBaixaEstoqueSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return motivoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(m -> OpcaoSelectDto.de(m.getId(), m.getNome()))
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public List<Map<String, Object>> buscarPorTermo(String termo, Integer limite) {
    String termoLimpo = termo != null ? termo.trim() : "";
    int limiteEfetivo = ServiceUtils.resolverLimiteBusca(limite, 50, 50);

    List<MotivoBaixaEstoque> motivos = termoLimpo.isEmpty()
        ? motivoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
            .stream()
            .limit(limiteEfetivo)
            .collect(Collectors.toList())
        : motivoRepository.findBySituacaoAndNomeContainingIgnoreCaseOrderByNomeAsc(
            SituacaoRegistroEnum.ATIVO,
            termoLimpo,
            PageRequest.of(0, limiteEfetivo)
        );

    MotivoBaixaEstoqueMapeador mapeador = new MotivoBaixaEstoqueMapeador(
        MotivoBaixaEstoqueMapeador.ID,
        MotivoBaixaEstoqueMapeador.NOME,
        MotivoBaixaEstoqueMapeador.SITUACAO
    );

    return mapeador.mapearLista(motivos);
  }

  @Transactional(readOnly = true)
  public CadastroSituacaoDadosIniciaisResponse obterDadosIniciais() {
    return CadastroSituacaoDadosIniciaisResponse.comSituacoesPadrao();
  }

  @Transactional(readOnly = true)
  public MotivoBaixaEstoqueResponse buscarPorId(Long id) {
    MotivoBaixaEstoque entidade = motivoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Motivo de baixa não encontrado com ID: " + id));
    return MotivoBaixaEstoqueResponse.fromEntity(entidade);
  }

  @Transactional
  public MotivoBaixaEstoqueResponse criar(MotivoBaixaEstoqueRequest request) {
    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do motivo de baixa é obrigatório.");
    if (motivoRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe um motivo cadastrado com o nome '" + nomeLimpo + "'.");
    }

    MotivoBaixaEstoque entidade = MotivoBaixaEstoque.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    return MotivoBaixaEstoqueResponse.fromEntity(motivoRepository.save(entidade));
  }

  @Transactional
  public MotivoBaixaEstoqueResponse atualizar(Long id, MotivoBaixaEstoqueRequest request) {
    MotivoBaixaEstoque entidade = motivoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Motivo de baixa não encontrado com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), entidade.getVersao());

    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do motivo de baixa é obrigatório.");
    if (motivoRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outro motivo cadastrado com o nome '" + nomeLimpo + "'.");
    }

    entidade.setNome(nomeLimpo);
    return MotivoBaixaEstoqueResponse.fromEntity(motivoRepository.save(entidade));
  }

  @Transactional
  public MotivoBaixaEstoqueResponse alterarSituacao(Long id, String novaSituacao) {
    MotivoBaixaEstoque entidade = motivoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Motivo de baixa não encontrado com ID: " + id));

    SituacaoRegistroEnum situacao = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_TEXTO);

    entidade.setSituacao(situacao);
    return MotivoBaixaEstoqueResponse.fromEntity(motivoRepository.save(entidade));
  }

  @Transactional
  public void deletar(Long id) {
    MotivoBaixaEstoque entidade = motivoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Motivo de baixa não encontrado com ID: " + id));

    if (movimentacaoRepository.existsByMotivoBaixaId(id)) {
      throw new BusinessException("Não é possível excluir este motivo pois já existem movimentações de estoque vinculadas a ele. Utilize a inativação.");
    }

    motivoRepository.delete(entidade);
  }
}
