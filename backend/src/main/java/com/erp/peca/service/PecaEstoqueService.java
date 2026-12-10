package com.erp.peca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.comum.util.ServiceUtils;
import com.erp.fornecedor.domain.Fornecedor;
import com.erp.fornecedor.repository.FornecedorRepository;
import com.erp.peca.domain.MotivoBaixaEstoque;
import com.erp.peca.domain.Peca;
import com.erp.peca.domain.PecaMovimentacao;
import com.erp.peca.domain.enums.TipoMovimentacaoPecaEnum;
import com.erp.peca.dto.AdicionarEstoquePecaRequest;
import com.erp.peca.dto.PecaResponse;
import com.erp.peca.dto.SubtrairEstoquePecaRequest;
import com.erp.peca.mapper.PecaMovimentacaoMapeador;
import com.erp.peca.repository.MotivoBaixaEstoqueRepository;
import com.erp.peca.repository.PecaMovimentacaoRepository;
import com.erp.peca.repository.PecaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PecaEstoqueService {

  private final PecaRepository pecaRepository;
  private final PecaMovimentacaoRepository movimentacaoRepository;
  private final FornecedorRepository fornecedorRepository;
  private final MotivoBaixaEstoqueRepository motivoBaixaEstoqueRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarMovimentacoes(Long pecaId, Pageable pageable) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    pecaRepository.findByIdAndEmpresaId(pecaId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + pecaId));

    Pageable paginacao = pageable;
    if (paginacao == null || paginacao.getSort().isUnsorted()) {
      int pageNumber = paginacao != null ? paginacao.getPageNumber() : 0;
      int pageSize = paginacao != null ? paginacao.getPageSize() : 10;
      paginacao = PageRequest.of(pageNumber, pageSize, Sort.by(Sort.Direction.DESC, "id"));
    }

    PecaMovimentacaoMapeador mapeador = new PecaMovimentacaoMapeador(
        PecaMovimentacaoMapeador.ID,
        PecaMovimentacaoMapeador.TIPO,
        PecaMovimentacaoMapeador.TIPO_DESCRICAO,
        PecaMovimentacaoMapeador.QUANTIDADE,
        PecaMovimentacaoMapeador.SALDO_ANTERIOR,
        PecaMovimentacaoMapeador.SALDO_POSTERIOR,
        PecaMovimentacaoMapeador.PRECO_CUSTO_UNITARIO,
        PecaMovimentacaoMapeador.VALOR_TOTAL,
        PecaMovimentacaoMapeador.VENDA_ID,
        PecaMovimentacaoMapeador.FORNECEDOR_ID,
        PecaMovimentacaoMapeador.FORNECEDOR_NOME,
        PecaMovimentacaoMapeador.MOTIVO_BAIXA_ID,
        PecaMovimentacaoMapeador.MOTIVO_BAIXA_NOME,
        PecaMovimentacaoMapeador.OBSERVACAO,
        PecaMovimentacaoMapeador.DATA_MOVIMENTACAO,
        PecaMovimentacaoMapeador.CRIADO_POR
    );

    return mapeador.mapearPagina(
        movimentacaoRepository.findByPecaIdAndEmpresaId(pecaId, empresaId, paginacao)
    );
  }

  @Transactional
  public void registrarEntradaInicial(
      Peca peca,
      Long empresaId,
      BigDecimal quantidadeInicial,
      BigDecimal custoInicial,
      Long fornecedorId,
      String observacaoInicial) {

    Fornecedor fornecedorInicial = buscarFornecedorAtivo(fornecedorId, empresaId);
    String obs = ServiceUtils.normalizarTextoOpcional(observacaoInicial);
    if (obs == null) {
      obs = "Saldo inicial informado no cadastro do produto";
    }

    registrarMovimentacao(
        peca,
        empresaId,
        TipoMovimentacaoPecaEnum.ENTRADA,
        quantidadeInicial,
        BigDecimal.ZERO,
        quantidadeInicial,
        custoInicial,
        null,
        fornecedorInicial,
        null,
        obs
    );
  }

  @Transactional
  public PecaResponse adicionarEstoque(Long id, AdicionarEstoquePecaRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Peca peca = pecaRepository.findByIdAndEmpresaIdComLock(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    BigDecimal qtdEntrada = request.getQuantidade();
    if (qtdEntrada == null || qtdEntrada.compareTo(BigDecimal.ZERO) <= 0) {
      throw new BusinessException("A quantidade adicionada ao estoque deve ser maior que zero.");
    }
    if (request.getPrecoCustoUnitario() == null || request.getPrecoCustoUnitario().compareTo(BigDecimal.ZERO) < 0) {
      throw new BusinessException("Informe o preço pago unitário.");
    }

    Fornecedor fornecedor = buscarFornecedorAtivo(request.getFornecedorId(), empresaId);
    BigDecimal custoUnitario = request.getPrecoCustoUnitario().setScale(2, RoundingMode.HALF_UP);
    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(peca.getEstoqueAtual());
    BigDecimal saldoPosterior = saldoAnterior.add(qtdEntrada);

    peca.setEstoqueAtual(saldoPosterior);
    peca.setUltimoCusto(custoUnitario);
    if (request.getNovoPrecoVenda() != null) {
      peca.setPrecoVenda(request.getNovoPrecoVenda().setScale(2, RoundingMode.HALF_UP));
    }

    Peca atualizada = pecaRepository.save(peca);

    registrarMovimentacao(
        atualizada,
        empresaId,
        TipoMovimentacaoPecaEnum.ENTRADA,
        qtdEntrada,
        saldoAnterior,
        saldoPosterior,
        custoUnitario,
        null,
        fornecedor,
        null,
        ServiceUtils.normalizarTextoOpcional(request.getObservacao())
    );

    return buscarDetalhesComEmpresa(atualizada.getId(), empresaId);
  }

  @Transactional
  public PecaResponse subtrairEstoque(Long id, SubtrairEstoquePecaRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Peca peca = pecaRepository.findByIdAndEmpresaIdComLock(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    BigDecimal qtdSaida = request.getQuantidade();
    if (qtdSaida == null || qtdSaida.compareTo(BigDecimal.ZERO) <= 0) {
      throw new BusinessException("A quantidade subtraída do estoque deve ser maior que zero.");
    }

    MotivoBaixaEstoque motivo = buscarMotivoBaixaAtivo(request.getMotivoBaixaId());

    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(peca.getEstoqueAtual());
    if (saldoAnterior.compareTo(qtdSaida) < 0) {
      throw new BusinessException(
          "Estoque insuficiente para a baixa solicitada. Disponível: "
              + saldoAnterior.stripTrailingZeros().toPlainString()
              + ", solicitado: " + qtdSaida.stripTrailingZeros().toPlainString() + "."
      );
    }

    BigDecimal saldoPosterior = saldoAnterior.subtract(qtdSaida);
    peca.setEstoqueAtual(saldoPosterior);
    Peca atualizada = pecaRepository.save(peca);

    registrarMovimentacao(
        atualizada,
        empresaId,
        TipoMovimentacaoPecaEnum.BAIXA_MANUAL,
        qtdSaida,
        saldoAnterior,
        saldoPosterior,
        ServiceUtils.valorNaoNegativo(peca.getUltimoCusto()),
        null,
        null,
        motivo,
        ServiceUtils.normalizarTextoOpcional(request.getObservacao())
    );

    return buscarDetalhesComEmpresa(atualizada.getId(), empresaId);
  }

  @Transactional
  public void registrarSaidaVenda(Long pecaId, BigDecimal quantidade, BigDecimal custoUnitario, Long vendaId, Long empresaId) {
    Peca peca = pecaRepository.findByIdAndEmpresaIdComLock(pecaId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + pecaId));

    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(peca.getEstoqueAtual());
    if (saldoAnterior.compareTo(quantidade) < 0) {
      throw new BusinessException(
          "Estoque insuficiente para o produto '" + peca.getNome() + "'. Disponível: "
              + saldoAnterior.stripTrailingZeros().toPlainString()
              + ", solicitado: " + quantidade.stripTrailingZeros().toPlainString() + "."
      );
    }

    BigDecimal saldoPosterior = saldoAnterior.subtract(quantidade);
    peca.setEstoqueAtual(saldoPosterior);
    pecaRepository.save(peca);

    registrarMovimentacao(
        peca,
        empresaId,
        TipoMovimentacaoPecaEnum.SAIDA_VENDA,
        quantidade,
        saldoAnterior,
        saldoPosterior,
        custoUnitario,
        vendaId,
        null,
        null,
        "Baixa automática pela venda #" + vendaId
    );
  }

  @Transactional
  public void registrarEstornoVenda(Long pecaId, BigDecimal quantidade, BigDecimal custoUnitario, Long vendaId, Long empresaId) {
    Peca peca = pecaRepository.findByIdAndEmpresaIdComLock(pecaId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + pecaId));

    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(peca.getEstoqueAtual());
    BigDecimal saldoPosterior = saldoAnterior.add(quantidade);
    peca.setEstoqueAtual(saldoPosterior);
    pecaRepository.save(peca);

    registrarMovimentacao(
        peca,
        empresaId,
        TipoMovimentacaoPecaEnum.ESTORNO_VENDA,
        quantidade,
        saldoAnterior,
        saldoPosterior,
        custoUnitario,
        vendaId,
        null,
        null,
        "Estorno automático por cancelamento da venda #" + vendaId
    );
  }

  private PecaResponse buscarDetalhesComEmpresa(Long id, Long empresaId) {
    Peca peca = pecaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));
    return PecaResponse.fromEntity(peca);
  }

  private void registrarMovimentacao(
      Peca peca,
      Long empresaId,
      TipoMovimentacaoPecaEnum tipo,
      BigDecimal quantidade,
      BigDecimal saldoAnterior,
      BigDecimal saldoPosterior,
      BigDecimal precoCustoUnitario,
      Long vendaId,
      Fornecedor fornecedor,
      MotivoBaixaEstoque motivoBaixa,
      String observacao) {

    BigDecimal custoEfetivo = ServiceUtils.valorNaoNegativo(precoCustoUnitario).setScale(2, RoundingMode.HALF_UP);
    BigDecimal valorTotal = quantidade.multiply(custoEfetivo).setScale(2, RoundingMode.HALF_UP);

    PecaMovimentacao movimentacao = PecaMovimentacao.builder()
        .peca(peca)
        .empresaId(empresaId)
        .tipo(tipo)
        .quantidade(quantidade)
        .saldoAnterior(saldoAnterior)
        .saldoPosterior(saldoPosterior)
        .precoCustoUnitario(custoEfetivo)
        .valorTotal(valorTotal)
        .vendaId(vendaId)
        .fornecedor(fornecedor)
        .motivoBaixa(motivoBaixa)
        .observacao(observacao)
        .dataMovimentacao(LocalDateTime.now())
        .build();

    movimentacaoRepository.save(movimentacao);
  }

  private Fornecedor buscarFornecedorAtivo(Long fornecedorId, Long empresaId) {
    if (fornecedorId == null) {
      return null;
    }
    Fornecedor fornecedor = fornecedorRepository.findByIdAndEmpresaId(fornecedorId, empresaId)
        .orElseThrow(() -> new BusinessException("Fornecedor não encontrado com ID: " + fornecedorId));
    if (!SituacaoRegistroEnum.ATIVO.equals(fornecedor.getSituacao())) {
      throw new BusinessException("O fornecedor selecionado está inativo.");
    }
    return fornecedor;
  }

  private MotivoBaixaEstoque buscarMotivoBaixaAtivo(Long motivoBaixaId) {
    if (motivoBaixaId == null) {
      throw new BusinessException("Motivo da baixa de estoque é obrigatório.");
    }
    MotivoBaixaEstoque motivo = motivoBaixaEstoqueRepository.findById(motivoBaixaId)
        .orElseThrow(() -> new BusinessException("Motivo de baixa de estoque não encontrado com ID: " + motivoBaixaId));
    if (!SituacaoRegistroEnum.ATIVO.equals(motivo.getSituacao())) {
      throw new BusinessException("O motivo de baixa selecionado está inativo.");
    }
    return motivo;
  }
}
