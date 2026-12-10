package com.erp.peca.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.comum.util.ServiceUtils;
import com.erp.peca.domain.MarcaPeca;
import com.erp.peca.domain.Peca;
import com.erp.peca.domain.TipoPeca;
import com.erp.peca.domain.UnidadeMedida;
import com.erp.peca.dto.PecaDadosIniciaisResponse;
import com.erp.peca.dto.PecaFiltroForm;
import com.erp.peca.dto.PecaRequest;
import com.erp.peca.dto.PecaResponse;
import com.erp.peca.mapper.PecaMapeador;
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
public class PecaService {

  private final PecaRepository pecaRepository;
  private final TipoPecaRepository tipoPecaRepository;
  private final MarcaPecaRepository marcaPecaRepository;
  private final UnidadeMedidaRepository unidadeMedidaRepository;
  private final PecaMovimentacaoRepository movimentacaoRepository;
  private final VendaItemRepository vendaItemRepository;
  private final MotivoBaixaEstoqueRepository motivoBaixaEstoqueRepository;
  private final PecaEstoqueService pecaEstoqueService;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(PecaFiltroForm filtro, Pageable pageable) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Pageable paginacao = ServiceUtils.resolverPageable(filtro, pageable);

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
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    String termoLimpo = termo != null ? termo.trim() : "";
    if (termoLimpo.length() < 2) {
      return List.of();
    }

    int limiteEfetivo = ServiceUtils.resolverLimiteBusca(limite, 50, 50);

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
    List<OpcaoSelectDto> situacoes = ServiceUtils.listarOpcoesSituacaoRegistro();

    List<OpcaoSelectDto> unidades = unidadeMedidaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(un -> OpcaoSelectDto.de(un.getId(), un.getNome()))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> tiposPeca = tipoPecaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(tipo -> OpcaoSelectDto.de(tipo.getId(), tipo.getNome()))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> marcasPeca = marcaPecaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(marca -> OpcaoSelectDto.de(marca.getId(), marca.getNome()))
        .collect(Collectors.toList());

    List<OpcaoSelectDto> motivosBaixa = motivoBaixaEstoqueRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
        .stream()
        .map(motivo -> OpcaoSelectDto.de(motivo.getId(), motivo.getNome()))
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
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Peca peca = pecaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));
    return PecaResponse.fromEntity(peca);
  }

  @Transactional
  public PecaResponse criar(PecaRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    String nomeLimpo = ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do produto é obrigatório.");

    TipoPeca tipoPeca = buscarTipoPeca(request.getTipoPecaId());
    MarcaPeca marcaPeca = buscarMarcaPeca(request.getMarcaPecaId());
    UnidadeMedida unidadeMedida = buscarUnidadeMedida(request.getUnidadeMedidaId());

    BigDecimal quantidadeInicial = ServiceUtils.valorNaoNegativo(request.getQuantidadeInicial());
    BigDecimal custoInicial = ServiceUtils.valorNaoNegativo(request.getPrecoCustoInicial()).setScale(2, RoundingMode.HALF_UP);
    if (quantidadeInicial.compareTo(BigDecimal.ZERO) > 0 && request.getPrecoCustoInicial() == null) {
      throw new BusinessException("Informe o preço pago unitário ao adicionar estoque inicial.");
    }
    BigDecimal custoProduto = quantidadeInicial.compareTo(BigDecimal.ZERO) > 0
        ? custoInicial
        : ServiceUtils.valorNaoNegativo(request.getUltimoCusto()).setScale(2, RoundingMode.HALF_UP);

    Peca peca = Peca.builder()
        .empresaId(empresaId)
        .tipoPeca(tipoPeca)
        .marcaPeca(marcaPeca)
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

    Peca salva = pecaRepository.save(peca);
    salva.setCodigo(gerarCodigoSkuUnico(empresaId, salva.getId()));
    salva = pecaRepository.save(salva);

    if (quantidadeInicial.compareTo(BigDecimal.ZERO) > 0) {
      pecaEstoqueService.registrarEntradaInicial(
          salva,
          empresaId,
          quantidadeInicial,
          custoInicial,
          request.getFornecedorId(),
          request.getObservacaoInicial()
      );
    }

    log.info("Produto cadastrado com sucesso: ID={}, SKU={}, EmpresaID={}", salva.getId(), salva.getCodigo(), empresaId);
    return PecaResponse.fromEntity(salva);
  }

  @Transactional
  public PecaResponse atualizar(Long id, PecaRequest request) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Peca peca = pecaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), peca.getVersao());

    if (peca.getCodigo() == null) {
      peca.setCodigo(gerarCodigoSkuUnico(empresaId, peca.getId()));
    }

    peca.setTipoPeca(buscarTipoPeca(request.getTipoPecaId()));
    peca.setMarcaPeca(buscarMarcaPeca(request.getMarcaPecaId()));
    peca.setUnidadeMedida(buscarUnidadeMedida(request.getUnidadeMedidaId()));
    peca.setNome(ServiceUtils.normalizarTextoObrigatorio(request.getNome(), "Nome do produto é obrigatório."));
    peca.setDescricao(ServiceUtils.normalizarTextoOpcional(request.getDescricao()));
    peca.setEstoqueMinimo(ServiceUtils.valorNaoNegativo(request.getEstoqueMinimo()));
    if (request.getUltimoCusto() != null) {
      peca.setUltimoCusto(ServiceUtils.valorNaoNegativo(request.getUltimoCusto()).setScale(2, RoundingMode.HALF_UP));
    }
    peca.setPrecoVenda(ServiceUtils.valorNaoNegativo(request.getPrecoVenda()).setScale(2, RoundingMode.HALF_UP));

    Peca atualizada = pecaRepository.save(peca);
    log.info("Produto atualizado com sucesso: ID={}, SKU={}, EmpresaID={}", atualizada.getId(), atualizada.getCodigo(), empresaId);
    return PecaResponse.fromEntity(atualizada);
  }

  @Transactional
  public PecaResponse alterarSituacao(Long id, String novaSituacao) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
    Peca peca = pecaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado com ID: " + id));

    SituacaoRegistroEnum situacao = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_TEXTO);

    if (SituacaoRegistroEnum.INATIVO.equals(situacao)
        && vendaItemRepository.existsByPecaIdAndVendaStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este produto pois existe venda/orçamento em andamento vinculado a ele.");
    }

    peca.setSituacao(situacao);
    return PecaResponse.fromEntity(pecaRepository.save(peca));
  }

  @Transactional
  public void deletar(Long id) {
    Long empresaId = TenantContext.obterEmpresaAtivaId();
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
}
