package com.erp.venda.service;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.peca.domain.Peca;
import com.erp.peca.repository.PecaRepository;
import com.erp.peca.service.PecaService;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.FormaPagamento;
import com.erp.venda.domain.Venda;
import com.erp.venda.domain.VendaItem;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.dto.FormaPagamentoResponse;
import com.erp.venda.dto.VendaDadosIniciaisResponse;
import com.erp.venda.dto.VendaFiltroForm;
import com.erp.venda.dto.VendaItemRequest;
import com.erp.venda.dto.VendaRequest;
import com.erp.venda.dto.VendaResponse;
import com.erp.venda.mapper.VendaMapeador;
import com.erp.venda.repository.FormaPagamentoRepository;
import com.erp.venda.repository.VendaRepository;
import com.erp.venda.repository.VendaSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class VendaService {

  private final VendaRepository vendaRepository;
  private final VeiculoRepository veiculoRepository;
  private final ClienteRepository clienteRepository;
  private final FormaPagamentoRepository formaPagamentoRepository;
  private final PecaRepository pecaRepository;
  private final PecaService pecaService;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(VendaFiltroForm filtro, Pageable pageable) {
    Long empresaId = obterEmpresaAtivaId();
    Pageable paginacao = filtro != null ? filtro.toPageable(pageable) : pageable;

    VendaMapeador mapeador = new VendaMapeador(
        VendaMapeador.ID,
        VendaMapeador.DATA_VENDA,
        VendaMapeador.VEICULO_PLACA,
        VendaMapeador.VEICULO_DESCRICAO,
        VendaMapeador.CLIENTE_NOME,
        VendaMapeador.FORMA_PAGAMENTO_ID,
        VendaMapeador.FORMA_PAGAMENTO_NOME,
        VendaMapeador.QUANTIDADE_PARCELAS,
        VendaMapeador.PAGAMENTO_PARCELAMENTO_RESUMO,
        VendaMapeador.QUANTIDADE_ITENS,
        VendaMapeador.VALOR_TOTAL,
        VendaMapeador.STATUS,
        VendaMapeador.STATUS_DESCRICAO
    );

    return mapeador.mapearPagina(
        vendaRepository.findAll(VendaSpecification.comFiltros(empresaId, filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public VendaDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> statuses = Arrays.stream(StatusVendaEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    List<FormaPagamento> formasAtivas = formaPagamentoRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO);

    List<OpcaoSelectDto> formas = formasAtivas.stream()
        .map(fp -> OpcaoSelectDto.builder()
            .id(fp.getId().intValue())
            .codigo(String.valueOf(fp.getId()))
            .valor(String.valueOf(fp.getId()))
            .descricao(fp.getNome())
            .build())
        .collect(Collectors.toList());

    List<FormaPagamentoResponse> formasDetalhes = formasAtivas.stream()
        .map(FormaPagamentoResponse::fromEntity)
        .collect(Collectors.toList());

    return VendaDadosIniciaisResponse.builder()
        .statuses(statuses)
        .formasPagamento(formas)
        .formasPagamentoDetalhes(formasDetalhes)
        .build();
  }

  @Transactional(readOnly = true)
  public VendaResponse buscarPorId(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Venda venda = vendaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Venda não encontrada com ID: " + id));
    return VendaResponse.fromEntity(venda);
  }

  @Transactional
  public VendaResponse criar(VendaRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    Veiculo veiculo = validarEBuscarVeiculo(request.getVeiculoId(), empresaId);
    Cliente cliente = validarEBuscarClienteVinculado(veiculo, request.getClienteId(), empresaId);
    FormaPagamento formaPagamento = buscarFormaPagamento(request.getFormaPagamentoId());
    int parcelas = resolverQuantidadeParcelas(formaPagamento, request.getQuantidadeParcelas());

    Venda venda = Venda.builder()
        .empresaId(empresaId)
        .veiculo(veiculo)
        .cliente(cliente)
        .formaPagamento(formaPagamento)
        .quantidadeParcelas(parcelas)
        .dataVenda(request.getDataVenda())
        .status(StatusVendaEnum.ORCAMENTO)
        .observacoes(normalizarObservacoes(request.getObservacoes()))
        .build();

    preencherItensETotais(venda, request, empresaId);

    Venda salva = vendaRepository.save(venda);
    if (Boolean.TRUE.equals(request.getFinalizar())) {
      return finalizarInterno(salva);
    }

    log.info("Venda (orçamento) cadastrada: ID={}, EmpresaID={}", salva.getId(), empresaId);
    return buscarPorId(salva.getId());
  }

  @Transactional
  public VendaResponse atualizar(Long id, VendaRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    Venda venda = vendaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Venda não encontrada com ID: " + id));

    if (!StatusVendaEnum.ORCAMENTO.equals(venda.getStatus())) {
      throw new BusinessException("Somente vendas com status Orçamento podem ser editadas.");
    }

    if (request.getVersao() != null && !request.getVersao().equals(venda.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    Veiculo veiculo = validarEBuscarVeiculo(request.getVeiculoId(), empresaId);
    Cliente cliente = validarEBuscarClienteVinculado(veiculo, request.getClienteId(), empresaId);
    FormaPagamento formaPagamento = buscarFormaPagamento(request.getFormaPagamentoId());
    int parcelas = resolverQuantidadeParcelas(formaPagamento, request.getQuantidadeParcelas());

    venda.setVeiculo(veiculo);
    venda.setCliente(cliente);
    venda.setFormaPagamento(formaPagamento);
    venda.setQuantidadeParcelas(parcelas);
    venda.setDataVenda(request.getDataVenda());
    venda.setObservacoes(normalizarObservacoes(request.getObservacoes()));

    preencherItensETotais(venda, request, empresaId);

    Venda atualizada = vendaRepository.save(venda);
    if (Boolean.TRUE.equals(request.getFinalizar())) {
      return finalizarInterno(atualizada);
    }

    log.info("Venda atualizada: ID={}, EmpresaID={}", atualizada.getId(), empresaId);
    return buscarPorId(atualizada.getId());
  }

  @Transactional
  public VendaResponse finalizar(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Venda venda = vendaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Venda não encontrada com ID: " + id));

    if (StatusVendaEnum.FINALIZADA.equals(venda.getStatus())) {
      throw new BusinessException("Esta venda já foi finalizada.");
    }
    if (StatusVendaEnum.CANCELADA.equals(venda.getStatus())) {
      throw new BusinessException("Não é possível finalizar uma venda cancelada.");
    }

    return finalizarInterno(venda);
  }

  @Transactional
  public VendaResponse cancelar(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Venda venda = vendaRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Venda não encontrada com ID: " + id));

    if (StatusVendaEnum.CANCELADA.equals(venda.getStatus())) {
      throw new BusinessException("Esta venda já está cancelada.");
    }

    if (StatusVendaEnum.FINALIZADA.equals(venda.getStatus())) {
      for (VendaItem item : venda.getItens()) {
        pecaService.registrarEstornoVenda(
            item.getPeca().getId(),
            item.getQuantidade(),
            item.getCustoUnitario(),
            venda.getId(),
            empresaId
        );
      }
    }

    venda.setStatus(StatusVendaEnum.CANCELADA);
    vendaRepository.save(venda);
    log.info("Venda cancelada: ID={}, EmpresaID={}", venda.getId(), empresaId);
    return buscarPorId(venda.getId());
  }

  @Transactional
  public void deletar(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Venda venda = vendaRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Venda não encontrada com ID: " + id));

    if (StatusVendaEnum.FINALIZADA.equals(venda.getStatus())) {
      throw new BusinessException("Não é possível excluir uma venda finalizada. Utilize o cancelamento para estornar o estoque.");
    }

    vendaRepository.delete(venda);
  }

  private VendaResponse finalizarInterno(Venda venda) {
    if (venda.getItens() == null || venda.getItens().isEmpty()) {
      throw new BusinessException("Adicione pelo menos um produto antes de finalizar a venda.");
    }

    for (VendaItem item : venda.getItens()) {
      pecaService.registrarSaidaVenda(
          item.getPeca().getId(),
          item.getQuantidade(),
          item.getCustoUnitario(),
          venda.getId(),
          venda.getEmpresaId()
      );
    }

    venda.setStatus(StatusVendaEnum.FINALIZADA);
    vendaRepository.save(venda);
    return buscarPorId(venda.getId());
  }

  private void preencherItensETotais(Venda venda, VendaRequest request, Long empresaId) {
    if (request.getItens() == null || request.getItens().isEmpty()) {
      throw new BusinessException("Adicione pelo menos um produto à venda.");
    }

    venda.limparItens();
    BigDecimal subtotal = BigDecimal.ZERO;

    for (VendaItemRequest itemReq : request.getItens()) {
      Peca peca = pecaRepository.findByIdAndEmpresaId(itemReq.getPecaId(), empresaId)
          .orElseThrow(() -> new BusinessException("Produto ID " + itemReq.getPecaId() + " não encontrado na empresa ativa."));

      BigDecimal quantidade = itemReq.getQuantidade();
      if (quantidade == null || quantidade.compareTo(BigDecimal.ZERO) <= 0) {
        throw new BusinessException("A quantidade do produto '" + peca.getNome() + "' deve ser maior que zero.");
      }

      BigDecimal valorUnitario = itemReq.getValorUnitario();
      if (valorUnitario == null || valorUnitario.compareTo(BigDecimal.ZERO) < 0) {
        throw new BusinessException("Valor unitário inválido para o produto '" + peca.getNome() + "'.");
      }
      valorUnitario = valorUnitario.setScale(2, RoundingMode.HALF_UP);

      BigDecimal custoUnitario = peca.getUltimoCusto() != null
          ? peca.getUltimoCusto().setScale(2, RoundingMode.HALF_UP)
          : BigDecimal.ZERO;

      BigDecimal subtotalItem = quantidade.multiply(valorUnitario).setScale(2, RoundingMode.HALF_UP);

      VendaItem item = VendaItem.builder()
          .peca(peca)
          .quantidade(quantidade)
          .valorUnitario(valorUnitario)
          .custoUnitario(custoUnitario)
          .valorSubtotal(subtotalItem)
          .build();

      venda.adicionarItem(item);
      subtotal = subtotal.add(subtotalItem);
    }

    BigDecimal desconto = request.getValorDesconto() != null
        ? request.getValorDesconto().setScale(2, RoundingMode.HALF_UP)
        : BigDecimal.ZERO;

    if (desconto.compareTo(BigDecimal.ZERO) < 0) {
      throw new BusinessException("O desconto não pode ser negativo.");
    }
    if (desconto.compareTo(subtotal) > 0) {
      throw new BusinessException("O desconto não pode ser maior que o subtotal da venda.");
    }

    venda.setValorSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
    venda.setValorDesconto(desconto);
    venda.setValorTotal(subtotal.subtract(desconto).setScale(2, RoundingMode.HALF_UP));
  }

  private Veiculo validarEBuscarVeiculo(Long veiculoId, Long empresaId) {
    return veiculoRepository.findWithDetailsByIdAndEmpresaId(veiculoId, empresaId)
        .orElseThrow(() -> new BusinessException("Veículo não encontrado na empresa ativa com ID: " + veiculoId));
  }

  private Cliente validarEBuscarClienteVinculado(Veiculo veiculo, Long clienteId, Long empresaId) {
    Cliente cliente = clienteRepository.findByIdAndEmpresaId(clienteId, empresaId)
        .orElseThrow(() -> new BusinessException("Cliente não encontrado na empresa ativa com ID: " + clienteId));

    boolean clienteVinculadoAoVeiculo = veiculo.getClientes() != null && veiculo.getClientes().stream()
        .anyMatch(vc -> vc.getCliente() != null && clienteId.equals(vc.getCliente().getId()));

    if (!clienteVinculadoAoVeiculo) {
      throw new BusinessException(
          "O cliente '" + cliente.getNomeRazaoSocial() + "' não está vinculado à placa " + veiculo.getPlaca() + "."
      );
    }

    return cliente;
  }

  private FormaPagamento buscarFormaPagamento(Long formaPagamentoId) {
    return formaPagamentoRepository.findById(formaPagamentoId)
        .orElseThrow(() -> new BusinessException("Forma de pagamento não encontrada com ID: " + formaPagamentoId));
  }

  private int resolverQuantidadeParcelas(FormaPagamento formaPagamento, Integer informado) {
    if (!Boolean.TRUE.equals(formaPagamento.getPermiteParcelamento())) {
      return 1;
    }
    int maxPermitido = formaPagamento.getMaximoParcelas() != null ? formaPagamento.getMaximoParcelas() : 24;
    int parcelas = informado != null ? informado : 1;
    if (parcelas < 1 || parcelas > maxPermitido) {
      throw new BusinessException(
          "Quantidade de parcelas inválida para '" + formaPagamento.getNome() + "'. Permitido: 1x até " + maxPermitido + "x."
      );
    }
    return parcelas;
  }

  private String normalizarObservacoes(String observacoes) {
    if (observacoes == null || observacoes.trim().isEmpty()) {
      return null;
    }
    return observacoes.trim();
  }

  private Long obterEmpresaAtivaId() {
    Long empresaId = TenantContext.getTenantId();
    if (empresaId == null) {
      throw new BusinessException("Nenhuma empresa ativa identificada na sessão");
    }
    return empresaId;
  }
}
