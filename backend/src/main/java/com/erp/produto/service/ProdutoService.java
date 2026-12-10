package com.erp.produto.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.comum.util.ServiceUtils;
import com.erp.produto.domain.MarcaProduto;
import com.erp.produto.domain.Produto;
import com.erp.produto.domain.TipoProduto;
import com.erp.produto.domain.UnidadeMedida;
import com.erp.produto.dto.ProdutoDadosIniciaisResponse;
import com.erp.produto.dto.ProdutoFiltroForm;
import com.erp.produto.dto.ProdutoRequest;
import com.erp.produto.dto.ProdutoResponse;
import com.erp.produto.mapper.ProdutoMapeador;
import com.erp.produto.repository.MarcaProdutoRepository;
import com.erp.produto.repository.MotivoBaixaEstoqueRepository;
import com.erp.produto.repository.ProdutoMovimentacaoRepository;
import com.erp.produto.repository.ProdutoRepository;
import com.erp.produto.repository.ProdutoSpecification;
import com.erp.produto.repository.TipoProdutoRepository;
import com.erp.produto.repository.UnidadeMedidaRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProdutoService {

  private final ProdutoRepository produtoRepository;
  private final TipoProdutoRepository tipoProdutoRepository;
  private final MarcaProdutoRepository marcaProdutoRepository;
  private final UnidadeMedidaRepository unidadeMedidaRepository;
  private final ProdutoMovimentacaoRepository movimentacaoRepository;
  private final VendaItemRepository vendaItemRepository;
  private final MotivoBaixaEstoqueRepository motivoBaixaEstoqueRepository;
  private final ProdutoEstoqueService produtoEstoqueService;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(ProdutoFiltroForm filtro, Pageable pageable) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Pageable paginacao = ServiceUtils.resolverPageable(filtro, pageable);

    ProdutoMapeador mapeador = new ProdutoMapeador(
        ProdutoMapeador.ID,
        ProdutoMapeador.CODIGO,
        ProdutoMapeador.NOME,
        ProdutoMapeador.TIPO_PRODUTO_NOME,
        ProdutoMapeador.MARCA_PRODUTO_NOME,
        ProdutoMapeador.UNIDADE_MEDIDA_NOME,
        ProdutoMapeador.ESTOQUE_ATUAL,
        ProdutoMapeador.ESTOQUE_MINIMO,
        ProdutoMapeador.ESTOQUE_BAIXO,
        ProdutoMapeador.ULTIMO_CUSTO,
        ProdutoMapeador.PRECO_VENDA,
        ProdutoMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        produtoRepository.findAll(ProdutoSpecification.comFiltros(empresaId, filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<Map<String, Object>> buscarPorTermo(String termo, Integer limite) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    String termoLimpo = termo != null ? termo.trim() : "";
    if (termoLimpo.length() < 2) {
      return List.of();
    }

    int limiteEfetivo = ServiceUtils.resolverLimiteBusca(limite, 50, 50);

    List<Produto> produtos = produtoRepository.buscarAtivasPorTermo(
        empresaId,
        SituacaoRegistroEnum.ATIVO,
        termoLimpo,
        PageRequest.of(0, limiteEfetivo)
    );

    ProdutoMapeador mapeador = new ProdutoMapeador(
        ProdutoMapeador.ID,
        ProdutoMapeador.CODIGO,
        ProdutoMapeador.NOME,
        ProdutoMapeador.TIPO_PRODUTO_NOME,
        ProdutoMapeador.MARCA_PRODUTO_NOME,
        ProdutoMapeador.UNIDADE_MEDIDA_NOME,
        ProdutoMapeador.ESTOQUE_ATUAL,
        ProdutoMapeador.PRECO_VENDA,
        ProdutoMapeador.SITUACAO
    );

    return mapeador.mapearLista(produtos);
  }

  @Transactional(readOnly = true)
  public ProdutoDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = ServiceUtils.listarOpcoesSituacaoRegistro();

    List<OpcaoSelectDto> unidades = unidadeMedidaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(un -> OpcaoSelectDto.de(un.getId(), un.getNome()))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> tiposProduto = tipoProdutoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(tipo -> OpcaoSelectDto.de(tipo.getId(), tipo.getNome()))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> marcasProduto = marcaProdutoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(marca -> OpcaoSelectDto.de(marca.getId(), marca.getNome()))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> motivosBaixa = motivoBaixaEstoqueRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(motivo -> OpcaoSelectDto.de(motivo.getId(), motivo.getNome()))
        .collect(Collectors.toList());

    return ProdutoDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .unidades(unidades)
        .tiposProduto(tiposProduto)
        .marcasProduto(marcasProduto)
        .motivosBaixa(motivosBaixa)
        .build();
  }

  @Transactional(readOnly = true)
  public ProdutoResponse buscarPorId(Long id) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Produto produto = produtoRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));
    return ProdutoResponse.fromEntity(produto);
  }

  @Transactional
  public ProdutoResponse criar(ProdutoRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do produto é obrigatório.");

    TipoProduto tipoProduto = buscarTipoProduto(request.getTipoProdutoId());
    MarcaProduto marcaProduto = buscarMarcaProduto(request.getMarcaProdutoId());
    UnidadeMedida unidadeMedida = buscarUnidadeMedida(request.getUnidadeMedidaId());

    BigDecimal quantidadeInicial = ServiceUtils.valorNaoNegativo(request.getQuantidadeInicial());
    BigDecimal custoInicial = ServiceUtils.valorNaoNegativo(request.getPrecoCustoInicial()).setScale(2, RoundingMode.HALF_UP);
    if (quantidadeInicial.compareTo(BigDecimal.ZERO) > 0 && request.getPrecoCustoInicial() == null) {
      throw new BusinessException("Informe o preço pago unitário ao adicionar estoque inicial.");
    }
    BigDecimal custoProduto = quantidadeInicial.compareTo(BigDecimal.ZERO) > 0
        ? custoInicial
        : ServiceUtils.valorNaoNegativo(request.getUltimoCusto()).setScale(2, RoundingMode.HALF_UP);

    Produto produto = Produto.builder()
        .empresaId(empresaId)
        .tipoProduto(tipoProduto)
        .marcaProduto(marcaProduto)
        .unidadeMedida(unidadeMedida)
        .codigo(null)
        .nome(nomeLimpo)
        .descricao(ServiceUtils.normalizarTextoOpcional(request.getDescricao()))
        .estoqueAtual(quantidadeInicial)
        .estoqueMinimo(ServiceUtils.valorNaoNegativo(request.getEstoqueMinimo()))
        .ultimoCusto(custoProduto)
        .precoVenda(ServiceUtils.valorNaoNegativo(request.getPrecoVenda()).setScale(2, RoundingMode.HALF_UP))
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    Produto salva = produtoRepository.save(produto);
    salva.setCodigo(gerarCodigoSkuUnico(empresaId, salva.getId()));
    salva = produtoRepository.save(salva);

    if (quantidadeInicial.compareTo(BigDecimal.ZERO) > 0) {
      produtoEstoqueService.registrarEntradaInicial(
          salva,
          empresaId,
          quantidadeInicial,
          custoInicial,
          request.getFornecedorId(),
          request.getObservacaoInicial()
      );
    }

    log.info("Produto cadastrado com sucesso: ID={}, SKU={}, EmpresaID={}", salva.getId(), salva.getCodigo(), empresaId);
    return ProdutoResponse.fromEntity(salva);
  }

  @Transactional
  public ProdutoResponse atualizar(Long id, ProdutoRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Produto produto = produtoRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), produto.getVersao());

    if (produto.getCodigo() == null) {
      produto.setCodigo(gerarCodigoSkuUnico(empresaId, produto.getId()));
    }

    produto.setTipoProduto(buscarTipoProduto(request.getTipoProdutoId()));
    produto.setMarcaProduto(buscarMarcaProduto(request.getMarcaProdutoId()));
    produto.setUnidadeMedida(buscarUnidadeMedida(request.getUnidadeMedidaId()));
    produto.setNome(ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do produto é obrigatório."));
    produto.setDescricao(ServiceUtils.normalizarTextoOpcional(request.getDescricao()));
    produto.setEstoqueMinimo(ServiceUtils.valorNaoNegativo(request.getEstoqueMinimo()));
    if (request.getUltimoCusto() != null) {
      produto.setUltimoCusto(ServiceUtils.valorNaoNegativo(request.getUltimoCusto()).setScale(2, RoundingMode.HALF_UP));
    }
    produto.setPrecoVenda(ServiceUtils.valorNaoNegativo(request.getPrecoVenda()).setScale(2, RoundingMode.HALF_UP));

    Produto atualizada = produtoRepository.save(produto);
    log.info("Produto atualizado com sucesso: ID={}, SKU={}, EmpresaID={}", atualizada.getId(), atualizada.getCodigo(), empresaId);
    return ProdutoResponse.fromEntity(atualizada);
  }

  @Transactional
  public ProdutoResponse alterarSituacao(Long id, String novaSituacao) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Produto produto = produtoRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    SituacaoRegistroEnum situacao = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_TEXTO);

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByProdutoIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este produto pois existe venda/orçamento em andamento vinculado a ele.");
    }

    produto.setSituacao(situacao);
    return ProdutoResponse.fromEntity(produtoRepository.save(produto));
  }

  @Transactional
  public void deletar(Long id) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Produto produto = produtoRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    if (vendaItemRepository.existsByProdutoId(id)) {
      throw new BusinessException("Não é possível excluir este produto pois existem vendas vinculadas a ele. Utilize a inativação.");
    }
    if (movimentacaoRepository.existsByProdutoId(id)) {
      throw new BusinessException("Não é possível excluir este produto pois existem movimentações de estoque vinculadas a ele. Utilize a inativação.");
    }

    produtoRepository.delete(produto);
  }

  private String gerarCodigoSkuUnico(Long empresaId, Long sequenciaBase) {
    long candidato = sequenciaBase != null ? sequenciaBase : 1L;
    while (true) {
      String sku = String.format("PRD-%05d", candidato);
      if (!produtoRepository.existsByEmpresaIdAndCodigoIgnoreCase(empresaId, sku)) {
        return sku;
      }
      candidato++;
    }
  }

  private TipoProduto buscarTipoProduto(Long tipoProdutoId) {
    return tipoProdutoRepository.findById(tipoProdutoId)
        .orElseThrow(() -> new BusinessException("Tipo de produto não encontrado com ID: " + tipoProdutoId));
  }

  private MarcaProduto buscarMarcaProduto(Long marcaProdutoId) {
    return marcaProdutoRepository.findById(marcaProdutoId)
        .orElseThrow(() -> new BusinessException("Marca de produto não encontrada com ID: " + marcaProdutoId));
  }

  private UnidadeMedida buscarUnidadeMedida(Long unidadeMedidaId) {
    return unidadeMedidaRepository.findById(unidadeMedidaId)
        .orElseThrow(() -> new BusinessException("Unidade de medida não encontrada com ID: " + unidadeMedidaId));
  }
}
