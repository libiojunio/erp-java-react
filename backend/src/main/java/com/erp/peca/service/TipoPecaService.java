package com.erp.peca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.peca.domain.TipoPeca;
import com.erp.peca.dto.TipoPecaFiltroForm;
import com.erp.peca.dto.TipoPecaRequest;
import com.erp.peca.dto.TipoPecaResponse;
import com.erp.peca.mapper.TipoPecaMapeador;
import com.erp.peca.repository.PecaRepository;
import com.erp.peca.repository.TipoPecaRepository;
import com.erp.peca.repository.TipoPecaSpecification;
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
public class TipoPecaService {

  private final TipoPecaRepository tipoPecaRepository;
  private final PecaRepository pecaRepository;
  private final VendaItemRepository vendaItemRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(TipoPecaFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = pageable;
    if (filtro != null) {
      paginacao = filtro.toPageable(pageable);
    }

    TipoPecaMapeador mapeador = new TipoPecaMapeador(
        TipoPecaMapeador.ID,
        TipoPecaMapeador.NOME,
        TipoPecaMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        tipoPecaRepository.findAll(TipoPecaSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return tipoPecaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(tipo -> OpcaoSelectDto.builder()
            .id(tipo.getId().intValue())
            .codigo(String.valueOf(tipo.getId()))
            .valor(String.valueOf(tipo.getId()))
            .descricao(tipo.getNome())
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
  public TipoPecaResponse buscarPorId(Long id) {
    TipoPeca tipo = tipoPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));
    return TipoPecaResponse.fromEntity(tipo);
  }

  @Transactional
  public TipoPecaResponse criar(TipoPecaRequest request) {
    String nomeLimpo = normalizarNome(request.getNome());
    if (tipoPecaRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe um tipo de produto cadastrado com o nome '" + nomeLimpo + "'.");
    }

    TipoPeca tipo = TipoPeca.builder()
        .nome(nomeLimpo)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    TipoPeca salvo = tipoPecaRepository.save(tipo);
    log.info("Tipo de produto cadastrado com sucesso: ID={}, Nome={}", salvo.getId(), salvo.getNome());
    return TipoPecaResponse.fromEntity(salvo);
  }

  @Transactional
  public TipoPecaResponse atualizar(Long id, TipoPecaRequest request) {
    TipoPeca tipo = tipoPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(tipo.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String nomeLimpo = normalizarNome(request.getNome());
    if (tipoPecaRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outro tipo de produto cadastrado com o nome '" + nomeLimpo + "'.");
    }

    tipo.setNome(nomeLimpo);
    TipoPeca atualizado = tipoPecaRepository.save(tipo);
    log.info("Tipo de produto atualizado com sucesso: ID={}, Nome={}", atualizado.getId(), atualizado.getNome());
    return TipoPecaResponse.fromEntity(atualizado);
  }

  @Transactional
  public TipoPecaResponse alterarSituacao(Long id, String novaSituacao) {
    TipoPeca tipo = tipoPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));

    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacao == null) {
      throw new BusinessException("Situação inválida. Valores permitidos: ATIVO ou INATIVO.");
    }

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByPecaTipoPecaIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este tipo de produto pois existe venda/orçamento em andamento para produto vinculado a ele.");
    }

    tipo.setSituacao(situacao);
    TipoPeca atualizado = tipoPecaRepository.save(tipo);
    return TipoPecaResponse.fromEntity(atualizado);
  }

  @Transactional
  public void deletar(Long id) {
    TipoPeca tipo = tipoPecaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Tipo de produto não encontrado com ID: " + id));

    if (pecaRepository.existsByTipoPecaId(id)) {
      throw new BusinessException("Não é possível excluir este tipo de produto pois existem produtos vinculados a ele. Utilize a inativação.");
    }

    tipoPecaRepository.delete(tipo);
  }

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("Nome do tipo de produto é obrigatório.");
    }
    return nome.trim();
  }
}
