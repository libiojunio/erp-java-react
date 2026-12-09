package com.erp.venda.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.venda.domain.FormaPagamento;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.dto.FormaPagamentoFiltroForm;
import com.erp.venda.dto.FormaPagamentoRequest;
import com.erp.venda.dto.FormaPagamentoResponse;
import com.erp.venda.mapper.FormaPagamentoMapeador;
import com.erp.venda.repository.FormaPagamentoRepository;
import com.erp.venda.repository.FormaPagamentoSpecification;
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
public class FormaPagamentoService {

  private final FormaPagamentoRepository formaPagamentoRepository;
  private final VendaRepository vendaRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(FormaPagamentoFiltroForm filtro, Pageable pageable) {
    Pageable paginacao = filtro != null ? filtro.toPageable(pageable) : pageable;

    FormaPagamentoMapeador mapeador = new FormaPagamentoMapeador(
        FormaPagamentoMapeador.ID,
        FormaPagamentoMapeador.NOME,
        FormaPagamentoMapeador.PERMITE_PARCELAMENTO,
        FormaPagamentoMapeador.MAXIMO_PARCELAS,
        FormaPagamentoMapeador.PARCELAMENTO_RESUMO,
        FormaPagamentoMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        formaPagamentoRepository.findAll(FormaPagamentoSpecification.comFiltros(filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return formaPagamentoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(fp -> OpcaoSelectDto.builder()
            .id(fp.getId().intValue())
            .codigo(String.valueOf(fp.getId()))
            .valor(String.valueOf(fp.getId()))
            .descricao(fp.getNome())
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
  public FormaPagamentoResponse buscarPorId(Long id) {
    FormaPagamento fp = formaPagamentoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Forma de pagamento não encontrada com ID: " + id));
    return FormaPagamentoResponse.fromEntity(fp);
  }

  @Transactional
  public FormaPagamentoResponse criar(FormaPagamentoRequest request) {
    String nomeLimpo = normalizarNome(request.getNome());
    if (formaPagamentoRepository.existsByNomeIgnoreCase(nomeLimpo)) {
      throw new BusinessException("Já existe uma forma de pagamento cadastrada com o nome '" + nomeLimpo + "'.");
    }

    boolean permite = Boolean.TRUE.equals(request.getPermiteParcelamento());
    int maxParcelas = resolverMaximoParcelas(permite, request.getMaximoParcelas());

    FormaPagamento entidade = FormaPagamento.builder()
        .nome(nomeLimpo)
        .permiteParcelamento(permite)
        .maximoParcelas(maxParcelas)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    return FormaPagamentoResponse.fromEntity(formaPagamentoRepository.save(entidade));
  }

  @Transactional
  public FormaPagamentoResponse atualizar(Long id, FormaPagamentoRequest request) {
    FormaPagamento entidade = formaPagamentoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Forma de pagamento não encontrada com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(entidade.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String nomeLimpo = normalizarNome(request.getNome());
    if (formaPagamentoRepository.existsByNomeIgnoreCaseAndIdNot(nomeLimpo, id)) {
      throw new BusinessException("Já existe outra forma de pagamento cadastrada com o nome '" + nomeLimpo + "'.");
    }

    boolean permite = Boolean.TRUE.equals(request.getPermiteParcelamento());
    int maxParcelas = resolverMaximoParcelas(permite, request.getMaximoParcelas());

    entidade.setNome(nomeLimpo);
    entidade.setPermiteParcelamento(permite);
    entidade.setMaximoParcelas(maxParcelas);
    return FormaPagamentoResponse.fromEntity(formaPagamentoRepository.save(entidade));
  }

  @Transactional
  public FormaPagamentoResponse alterarSituacao(Long id, String novaSituacao) {
    FormaPagamento entidade = formaPagamentoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Forma de pagamento não encontrada com ID: " + id));

    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacao == null) {
      throw new BusinessException("Situação inválida. Valores permitidos: ATIVO ou INATIVO.");
    }

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaRepository.existsByFormaPagamentoIdAndStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar esta forma de pagamento pois existe venda/orçamento em andamento vinculado a ela.");
    }

    entidade.setSituacao(situacao);
    return FormaPagamentoResponse.fromEntity(formaPagamentoRepository.save(entidade));
  }

  @Transactional
  public void deletar(Long id) {
    FormaPagamento entidade = formaPagamentoRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Forma de pagamento não encontrada com ID: " + id));

    if (vendaRepository.existsByFormaPagamentoId(id)) {
      throw new BusinessException("Não é possível excluir esta forma de pagamento pois existem vendas vinculadas a ela. Utilize a inativação.");
    }

    formaPagamentoRepository.delete(entidade);
  }

  private int resolverMaximoParcelas(boolean permite, Integer informado) {
    if (!permite) {
      return 1;
    }
    int max = informado != null ? informado : 24;
    if (max < 1 || max > 24) {
      throw new BusinessException("O máximo de parcelas deve ficar entre 1 e 24.");
    }
    return max;
  }

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("Nome da forma de pagamento é obrigatório.");
    }
    return nome.trim();
  }
}
