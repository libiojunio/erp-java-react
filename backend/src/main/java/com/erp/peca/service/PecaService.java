package com.erp.peca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.fornecedor.domain.Fornecedor;
import com.erp.fornecedor.repository.FornecedorRepository;
import com.erp.peca.domain.MarcaPeca;
import com.erp.peca.domain.MotivoBaixaEstoque;
import com.erp.peca.domain.Peca;
import com.erp.peca.domain.PecaMovimentacao;
import com.erp.peca.domain.TipoPeca;
import com.erp.peca.domain.UnidadeMedida;
import com.erp.peca.domain.enums.TipoMovimentacaoPecaEnum;
import com.erp.peca.dto.AdicionarEstoquePecaRequest;
import com.erp.peca.dto.PecaDadosIniciaisResponse;
import com.erp.peca.dto.PecaFiltroForm;
import com.erp.peca.dto.PecaRequest;
import com.erp.peca.dto.PecaResponse;
import com.erp.peca.dto.SubtrairEstoquePecaRequest;
import com.erp.peca.mapper.PecaMapeador;
import com.erp.peca.mapper.PecaMovimentacaoMapeador;
import com.erp.peca.repository.MarcaPecaRepository;
import com.erp.peca.repository.MotivoBaixaEstoqueRepository;
import com.erp.peca.repository.PecaMovimentacaoRepository;
import com.erp.peca.repository.PecaRepository;
import com.erp.peca.repository.PecaSpecification;
import com.erp.peca.repository.TipoPecaRepository;
import com.erp.peca.repository.UnidadeMedidaRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaItemRepository;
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
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PecaService {

  private final PecaRepository pecaRepository;
  private final TipoPecaRepository tipoPecaRepository;
  private final MarcaPecaRepository marcaPecaRepository;
  private final UnidadeMedidaRepository unidadeMedidaRepository;
  private final PecaMovimentacaoRepository movimentacaoRepository;
  private final VendaItemRepository vendaItemRepository;
  private final FornecedorRepository fornecedorRepository;
  private final MotivoBaixaEstoqueRepository motivoBaixaEstoqueRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(PecaFiltroForm filtro, Pageable pageable) {
    Long empresaId = obterEmpresaAtivaId();
    Pageable paginacao = pageable;
    if (filtro != null) {
      paginacao = filtro.toPageable(pageable);
    }

    PecaMapeador mapeador = new PecaMapeador(
        PecaMapeador.ID,
        PecaMapeador.CODIGO,
        PecaMapeador.NOME,
        PecaMapeador.TIPO_PECA_NOME,
        PecaMapeador.MARCA_PECA_NOME,
        PecaMapeador.UNIDADE_MEDIDA_NOME,
        PecaMapeador.ESTOQUE_ATUAL,
        PecaMapeador.ESTOQUE_MINIMO,
        PecaMapeador.ESTOQUE_BAIXO,
        PecaMapeador.ULTIMO_CUSTO,
        PecaMapeador.PRECO_VENDA,
        PecaMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        pecaRepository.findAll(PecaSpecification.comFiltros(empresaId, filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<Map<String, Object>> buscarPorTermo(String termo, Integer limite) {
    Long empresaId = obterEmpresaAtivaId();
    String termoLimpo = termo != null ? termo.trim() : "";
    if (termoLimpo.length() < 2) {
      return List.of();
    }

    int limiteEfetivo = limite != null ? Math.min(Math.max(limite, 1), 50) : 50;

    List<Peca> pecas = pecaRepository.buscarAtivasPorTermo(
        empresaId,
        SituacaoRegistroEnum.ATIVO,
        termoLimpo,
        PageRequest.of(0, limiteEfetivo)
    );

    PecaMapeador mapeador = new PecaMapeador(
        PecaMapeador.ID,
        PecaMapeador.CODIGO,
        PecaMapeador.NOME,
        PecaMapeador.TIPO_PECA_NOME,
        PecaMapeador.MARCA_PECA_NOME,
        PecaMapeador.UNIDADE_MEDIDA_NOME,
        PecaMapeador.ESTOQUE_ATUAL,
        PecaMapeador.PRECO_VENDA,
        PecaMapeador.SITUACAO
    );

    return mapeador.mapearLista(pecas);
  }

  @Transactional(readOnly = true)
  public PecaDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoRegistroEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    List<OpcaoSelectDto> unidades = unidadeMedidaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(un -> OpcaoSelectDto.builder()
            .id(un.getId().intValue())
            .codigo(String.valueOf(un.getId()))
            .valor(String.valueOf(un.getId()))
            .descricao(un.getNome())
            .build())
        .collect(Collectors.toList());

    List<OpcaoSelectDto> tiposPeca = tipoPecaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(tipo -> OpcaoSelectDto.builder()
            .id(tipo.getId().intValue())
            .codigo(String.valueOf(tipo.getId()))
            .valor(String.valueOf(tipo.getId()))
            .descricao(tipo.getNome())
            .build())
        .collect(Collectors.toList());

    List<OpcaoSelectDto> marcasPeca = marcaPecaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(marca -> OpcaoSelectDto.builder()
            .id(marca.getId().intValue())
            .codigo(String.valueOf(marca.getId()))
            .valor(String.valueOf(marca.getId()))
            .descricao(marca.getNome())
            .build())
        .collect(Collectors.toList());

    List<OpcaoSelectDto> motivosBaixa = motivoBaixaEstoqueRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(motivo -> OpcaoSelectDto.builder()
            .id(motivo.getId().intValue())
            .codigo(String.valueOf(motivo.getId()))
            .valor(String.valueOf(motivo.getId()))
            .descricao(motivo.getNome())
            .build())
        .collect(Collectors.toList());

    return PecaDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .unidades(unidades)
        .tiposPeca(tiposPeca)
        .marcasPeca(marcasPeca)
        .motivosBaixa(motivosBaixa)
        .build();
  }

  @Transactional(readOnly = true)
  public PecaResponse buscarPorId(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Peca peca = pecaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));
    return PecaResponse.fromEntity(peca);
  }

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarMovimentacoes(Long pecaId, Pageable pageable) {
    Long empresaId = obterEmpresaAtivaId();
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
  public PecaResponse criar(PecaRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    String nomeLimpo = normalizarNome(request.getNome());

    TipoPeca tipoPeca = buscarTipoPeca(request.getTipoPecaId());
    MarcaPeca marcaPeca = buscarMarcaPeca(request.getMarcaPecaId());
    UnidadeMedida unidadeMedida = buscarUnidadeMedida(request.getUnidadeMedidaId());

    BigDecimal quantidadeInicial = valorNaoNegativo(request.getQuantidadeInicial());
    BigDecimal custoInicial = valorNaoNegativo(request.getPrecoCustoInicial()).setScale(2, RoundingMode.HALF_UP);
    if (quantidadeInicial.compareTo(BigDecimal.ZERO) > 0 && request.getPrecoCustoInicial() == null) {
      throw new BusinessException("Informe o preço pago unitário ao adicionar estoque inicial.");
    }
    BigDecimal custoProduto = quantidadeInicial.compareTo(BigDecimal.ZERO) > 0
        ? custoInicial
        : valorNaoNegativo(request.getUltimoCusto()).setScale(2, RoundingMode.HALF_UP);

    Peca peca = Peca.builder()
        .empresaId(empresaId)
        .tipoPeca(tipoPeca)
        .marcaPeca(marcaPeca)
        .unidadeMedida(unidadeMedida)
        .codigo(null)
        .nome(nomeLimpo)
        .descricao(normalizarTextoOpcional(request.getDescricao()))
        .estoqueAtual(quantidadeInicial)
        .estoqueMinimo(valorNaoNegativo(request.getEstoqueMinimo()))
        .ultimoCusto(custoProduto)
        .precoVenda(valorNaoNegativo(request.getPrecoVenda()).setScale(2, RoundingMode.HALF_UP))
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    Peca salva = pecaRepository.save(peca);
    salva.setCodigo(gerarCodigoSkuUnico(empresaId, salva.getId()));
    salva = pecaRepository.save(salva);

    if (quantidadeInicial.compareTo(BigDecimal.ZERO) > 0) {
      Fornecedor fornecedorInicial = buscarFornecedorAtivo(request.getFornecedorId(), empresaId);
      String obs = normalizarTextoOpcional(request.getObservacaoInicial());
      if (obs == null) {
        obs = "Saldo inicial informado no cadastro do produto";
      }
      registrarMovimentacao(
          salva,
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

    log.info("Produto cadastrado com sucesso: ID={}, SKU={}, EmpresaID={}", salva.getId(), salva.getCodigo(), empresaId);
    return PecaResponse.fromEntity(salva);
  }

  @Transactional
  public PecaResponse atualizar(Long id, PecaRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    Peca peca = pecaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(peca.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    if (peca.getCodigo() == null) {
      peca.setCodigo(gerarCodigoSkuUnico(empresaId, peca.getId()));
    }

    TipoPeca tipoPeca = buscarTipoPeca(request.getTipoPecaId());
    MarcaPeca marcaPeca = buscarMarcaPeca(request.getMarcaPecaId());
    UnidadeMedida unidadeMedida = buscarUnidadeMedida(request.getUnidadeMedidaId());

    peca.setTipoPeca(tipoPeca);
    peca.setMarcaPeca(marcaPeca);
    peca.setUnidadeMedida(unidadeMedida);
    peca.setNome(normalizarNome(request.getNome()));
    peca.setDescricao(normalizarTextoOpcional(request.getDescricao()));
    peca.setEstoqueMinimo(valorNaoNegativo(request.getEstoqueMinimo()));
    if (request.getUltimoCusto() != null) {
      peca.setUltimoCusto(valorNaoNegativo(request.getUltimoCusto()).setScale(2, RoundingMode.HALF_UP));
    }
    peca.setPrecoVenda(valorNaoNegativo(request.getPrecoVenda()).setScale(2, RoundingMode.HALF_UP));

    Peca atualizada = pecaRepository.save(peca);
    log.info("Produto atualizado com sucesso: ID={}, SKU={}, EmpresaID={}", atualizada.getId(), atualizada.getCodigo(), empresaId);
    return PecaResponse.fromEntity(atualizada);
  }

  @Transactional
  public PecaResponse adicionarEstoque(Long id, AdicionarEstoquePecaRequest request) {
    Long empresaId = obterEmpresaAtivaId();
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
    BigDecimal saldoAnterior = valorNaoNegativo(peca.getEstoqueAtual());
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
        normalizarTextoOpcional(request.getObservacao())
    );

    return buscarPorId(atualizada.getId());
  }

  @Transactional
  public PecaResponse subtrairEstoque(Long id, SubtrairEstoquePecaRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    Peca peca = pecaRepository.findByIdAndEmpresaIdComLock(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    BigDecimal qtdSaida = request.getQuantidade();
    if (qtdSaida == null || qtdSaida.compareTo(BigDecimal.ZERO) <= 0) {
      throw new BusinessException("A quantidade subtraída do estoque deve ser maior que zero.");
    }

    MotivoBaixaEstoque motivo = buscarMotivoBaixaAtivo(request.getMotivoBaixaId());

    BigDecimal saldoAnterior = valorNaoNegativo(peca.getEstoqueAtual());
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
        valorNaoNegativo(peca.getUltimoCusto()),
        null,
        null,
        motivo,
        normalizarTextoOpcional(request.getObservacao())
    );

    return buscarPorId(atualizada.getId());
  }

  @Transactional
  public void registrarSaidaVenda(Long pecaId, BigDecimal quantidade, BigDecimal custoUnitario, Long vendaId, Long empresaId) {
    Peca peca = pecaRepository.findByIdAndEmpresaIdComLock(pecaId, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + pecaId));

    BigDecimal saldoAnterior = valorNaoNegativo(peca.getEstoqueAtual());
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

    BigDecimal saldoAnterior = valorNaoNegativo(peca.getEstoqueAtual());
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

  @Transactional
  public PecaResponse alterarSituacao(Long id, String novaSituacao) {
    Long empresaId = obterEmpresaAtivaId();
    Peca peca = pecaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacao == null) {
      throw new BusinessException("Situação inválida. Valores permitidos: ATIVO ou INATIVO.");
    }

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByPecaIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este produto pois existe venda/orçamento em andamento vinculado a ele.");
    }

    peca.setSituacao(situacao);
    return PecaResponse.fromEntity(pecaRepository.save(peca));
  }

  @Transactional
  public void deletar(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Peca peca = pecaRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    if (vendaItemRepository.existsByPecaId(id)) {
      throw new BusinessException("Não é possível excluir este produto pois existem vendas vinculadas a ele. Utilize a inativação.");
    }
    if (movimentacaoRepository.existsByPecaId(id)) {
      throw new BusinessException("Não é possível excluir este produto pois existem movimentações de estoque vinculadas a ele. Utilize a inativação.");
    }

    pecaRepository.delete(peca);
  }

  private String gerarCodigoSkuUnico(Long empresaId, Long sequenciaBase) {
    long candidato = sequenciaBase != null ? sequenciaBase : 1L;
    while (true) {
      String sku = String.format("PEC-%05d", candidato);
      if (!pecaRepository.existsByEmpresaIdAndCodigoIgnoreCase(empresaId, sku)) {
        return sku;
      }
      candidato++;
    }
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

    BigDecimal custoEfetivo = valorNaoNegativo(precoCustoUnitario).setScale(2, RoundingMode.HALF_UP);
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

  private TipoPeca buscarTipoPeca(Long tipoPecaId) {
    return tipoPecaRepository.findById(tipoPecaId)
        .orElseThrow(() -> new BusinessException("Tipo de produto não encontrado com ID: " + tipoPecaId));
  }

  private MarcaPeca buscarMarcaPeca(Long marcaPecaId) {
    return marcaPecaRepository.findById(marcaPecaId)
        .orElseThrow(() -> new BusinessException("Marca de produto não encontrada com ID: " + marcaPecaId));
  }

  private UnidadeMedida buscarUnidadeMedida(Long unidadeMedidaId) {
    return unidadeMedidaRepository.findById(unidadeMedidaId)
        .orElseThrow(() -> new BusinessException("Unidade de medida não encontrada com ID: " + unidadeMedidaId));
  }

  private String normalizarNome(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("Nome do produto é obrigatório.");
    }
    return nome.trim();
  }

  private String normalizarTextoOpcional(String texto) {
    if (texto == null || texto.trim().isEmpty()) {
      return null;
    }
    return texto.trim();
  }

  private BigDecimal valorNaoNegativo(BigDecimal valor) {
    if (valor == null || valor.compareTo(BigDecimal.ZERO) < 0) {
      return BigDecimal.ZERO;
    }
    return valor;
  }

  private Long obterEmpresaAtivaId() {
    Long empresaId = TenantContext.getTenantId();
    if (empresaId == null) {
      throw new BusinessException("Nenhuma empresa ativa identificada na sessão");
    }
    return empresaId;
  }
}
