package com.erp.peca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.peca.domain.MotivoBaixaEstoque;
import com.erp.peca.dto.MotivoBaixaEstoqueFiltroForm;
import com.erp.peca.dto.MotivoBaixaEstoqueRequest;
import com.erp.peca.dto.MotivoBaixaEstoqueResponse;
import com.erp.peca.mapper.MotivoBaixaEstoqueMapeador;
import com.erp.peca.repository.MotivoBaixaEstoqueRepository;
import com.erp.peca.repository.MotivoBaixaEstoqueSpecification;
import com.erp.peca.repository.PecaMovimentacaoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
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
public class MotivoBaixaEstoqueService {

  private final MotivoBaixaEstoqueRepository motivoRepository;
  private final PecaMovimentacaoRepository movimentacaoRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(MotivoBaixaEstoqueFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = filtro != null ? filtro.toPageable(pageable) : pageable;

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
        .map(m -> OpcaoSelectDto.builder()
            .id(m.getId().intValue())
            .codigo(String.valueOf(m.getId()))
            .valor(String.valueOf(m.getId()))
            .descricao(m.getNome())
            .build())
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public List<Map<String, Object>> buscarPorTermo(String termo, Integer limite) {
    String termoLimpo = termo != null ? termo.trim() : "";
    int limiteEfetivo = limite != null ? Math.min(Math.max(limite, 1), 50) : 50;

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
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoRegistroEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    return CadastroSituacaoDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .build();
  }

  @Transactional(readOnly = true)
  public MotivoBaixaEstoqueResponse buscarPorId(Long id) {
    MotivoBaixaEstoque entidade = motivoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Motivo de baixa não encontrado com ID: " + id));
    return MotivoBaixaEstoqueResponse.fromEntity(entidade);
  }

  @Transactional
  public MotivoBaixaEstoqueResponse criar(MotivoBaixaEstoqueRequest request) {
    String nomeLimpo = normalizarNome(request.getNome());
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

    if (request.getVersao() != null && !request.getVersao().equals(entidade.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String nomeLimpo = normalizarNome(request.getNome());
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

    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacao == null) {
      throw new BusinessException("Situação inválida. Valores permitidos: ATIVO ou INATIVO.");
    }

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

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("Nome do motivo de baixa é obrigatório.");
    }
    return nome.trim();
  }
}
