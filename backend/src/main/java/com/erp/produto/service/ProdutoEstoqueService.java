package com.erp.produto.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.comum.util.ServiceUtils;
import com.erp.fornecedor.domain.Fornecedor;
import com.erp.fornecedor.repository.FornecedorRepository;
import com.erp.produto.domain.MotivoBaixaEstoque;
import com.erp.produto.domain.Produto;
import com.erp.produto.domain.ProdutoMovimentacao;
import com.erp.produto.domain.enums.TipoMovimentacaoProdutoEnum;
import com.erp.produto.dto.AdicionarEstoqueProdutoRequest;
import com.erp.produto.dto.ProdutoResponse;
import com.erp.produto.dto.SubtrairEstoqueProdutoRequest;
import com.erp.produto.mapper.ProdutoMovimentacaoMapeador;
import com.erp.produto.repository.MotivoBaixaEstoqueRepository;
import com.erp.produto.repository.ProdutoMovimentacaoRepository;
import com.erp.produto.repository.ProdutoRepository;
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
public class ProdutoEstoqueService {

  private final ProdutoRepository produtoRepository;
  private final ProdutoMovimentacaoRepository movimentacaoRepository;
  private final FornecedorRepository fornecedorRepository;
  private final MotivoBaixaEstoqueRepository motivoBaixaEstoqueRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarMovimentacoes(Long produtoId, Pageable pageable) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    produtoRepository.findByIdAndEmpresaId(produtoId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + produtoId));

    Pageable paginacao = pageable;
    if (paginacao == null || paginacao.getSort().isUnsorted()) {
      int pageNumber = paginacao != null ? paginacao.getPageNumber() : 0;
      int pageSize = paginacao != null ? paginacao.getPageSize() : 10;
      paginacao = PageRequest.of(pageNumber, pageSize, Sort.by(Sort.Direction.DESC, "id"));
    }

    ProdutoMovimentacaoMapeador mapeador = new ProdutoMovimentacaoMapeador(
        ProdutoMovimentacaoMapeador.ID,
        ProdutoMovimentacaoMapeador.TIPO,
        ProdutoMovimentacaoMapeador.TIPO_DESCRICAO,
        ProdutoMovimentacaoMapeador.QUANTIDADE,
        ProdutoMovimentacaoMapeador.SALDO_ANTERIOR,
        ProdutoMovimentacaoMapeador.SALDO_POSTERIOR,
        ProdutoMovimentacaoMapeador.PRECO_CUSTO_UNITARIO,
        ProdutoMovimentacaoMapeador.VALOR_TOTAL,
        ProdutoMovimentacaoMapeador.VENDA_ID,
        ProdutoMovimentacaoMapeador.FORNECEDOR_ID,
        ProdutoMovimentacaoMapeador.FORNECEDOR_NOME,
        ProdutoMovimentacaoMapeador.MOTIVO_BAIXA_ID,
        ProdutoMovimentacaoMapeador.MOTIVO_BAIXA_NOME,
        ProdutoMovimentacaoMapeador.OBSERVACAO,
        ProdutoMovimentacaoMapeador.DATA_MOVIMENTACAO,
        ProdutoMovimentacaoMapeador.CRIADO_POR
    );

    return mapeador.mapearPagina(
        movimentacaoRepository.findByProdutoIdAndEmpresaId(produtoId, empresaId, paginacao)
    );
  }

  @Transactional
  public void registrarEntradaInicial(
      Produto produto,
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
        produto,
        empresaId,
        TipoMovimentacaoProdutoEnum.ENTRADA,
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
  public ProdutoResponse adicionarEstoque(Long id, AdicionarEstoqueProdutoRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Produto produto = produtoRepository.findByIdAndEmpresaIdComLock(id, empresaId)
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
    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(produto.getEstoqueAtual());
    BigDecimal saldoPosterior = saldoAnterior.add(qtdEntrada);

    produto.setEstoqueAtual(saldoPosterior);
    produto.setUltimoCusto(custoUnitario);
    if (request.getNovoPrecoVenda() != null) {
      produto.setPrecoVenda(request.getNovoPrecoVenda().setScale(2, RoundingMode.HALF_UP));
    }

    Produto atualizada = produtoRepository.save(produto);

    registrarMovimentacao(
        atualizada,
        empresaId,
        TipoMovimentacaoProdutoEnum.ENTRADA,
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
  public ProdutoResponse subtrairEstoque(Long id, SubtrairEstoqueProdutoRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Produto produto = produtoRepository.findByIdAndEmpresaIdComLock(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    BigDecimal qtdSaida = request.getQuantidade();
    if (qtdSaida == null || qtdSaida.compareTo(BigDecimal.ZERO) <= 0) {
      throw new BusinessException("A quantidade subtraída do estoque deve ser maior que zero.");
    }

    MotivoBaixaEstoque motivo = buscarMotivoBaixaAtivo(request.getMotivoBaixaId());

    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(produto.getEstoqueAtual());
    if (saldoAnterior.compareTo(qtdSaida) < 0) {
      throw new BusinessException(
          "Estoque insuficiente para a baixa solicitada. Disponível: "
              + saldoAnterior.stripTrailingZeros().toPlainString()
              + ", solicitado: " + qtdSaida.stripTrailingZeros().toPlainString() + "."
      );
    }

    BigDecimal saldoPosterior = saldoAnterior.subtract(qtdSaida);
    produto.setEstoqueAtual(saldoPosterior);
    Produto atualizada = produtoRepository.save(produto);

    registrarMovimentacao(
        atualizada,
        empresaId,
        TipoMovimentacaoProdutoEnum.BAIXA_MANUAL,
        qtdSaida,
        saldoAnterior,
        saldoPosterior,
        ServiceUtils.valorNaoNegativo(produto.getUltimoCusto()),
        null,
        null,
        motivo,
        ServiceUtils.normalizarTextoOpcional(request.getObservacao())
    );

    return buscarDetalhesComEmpresa(atualizada.getId(), empresaId);
  }

  @Transactional
  public void registrarSaidaVenda(Long produtoId, BigDecimal quantidade, BigDecimal custoUnitario, Long vendaId, Long empresaId) {
    Produto produto = produtoRepository.findByIdAndEmpresaIdComLock(produtoId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + produtoId));

    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(produto.getEstoqueAtual());
    if (saldoAnterior.compareTo(quantidade) < 0) {
      throw new BusinessException(
          "Estoque insuficiente para o produto '" + produto.getNome() + "'. Disponível: "
              + saldoAnterior.stripTrailingZeros().toPlainString()
              + ", solicitado: " + quantidade.stripTrailingZeros().toPlainString() + "."
      );
    }

    BigDecimal saldoPosterior = saldoAnterior.subtract(quantidade);
    produto.setEstoqueAtual(saldoPosterior);
    produtoRepository.save(produto);

    registrarMovimentacao(
        produto,
        empresaId,
        TipoMovimentacaoProdutoEnum.SAIDA_VENDA,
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
  public void registrarEstornoVenda(Long produtoId, BigDecimal quantidade, BigDecimal custoUnitario, Long vendaId, Long empresaId) {
    Produto produto = produtoRepository.findByIdAndEmpresaIdComLock(produtoId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + produtoId));

    BigDecimal saldoAnterior = ServiceUtils.valorNaoNegativo(produto.getEstoqueAtual());
    BigDecimal saldoPosterior = saldoAnterior.add(quantidade);
    produto.setEstoqueAtual(saldoPosterior);
    produtoRepository.save(produto);

    registrarMovimentacao(
        produto,
        empresaId,
        TipoMovimentacaoProdutoEnum.ESTORNO_VENDA,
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

  private ProdutoResponse buscarDetalhesComEmpresa(Long id, Long empresaId) {
    Produto produto = produtoRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));
    return ProdutoResponse.fromEntity(produto);
  }

  private void registrarMovimentacao(
      Produto produto,
      Long empresaId,
      TipoMovimentacaoProdutoEnum tipo,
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

    ProdutoMovimentacao movimentacao = ProdutoMovimentacao.builder()
        .produto(produto)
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
