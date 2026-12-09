package com.erp.veiculo.service;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.mapper.ClienteMapeador;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.veiculo.domain.Cor;
import com.erp.veiculo.domain.Marca;
import com.erp.veiculo.domain.Modelo;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.domain.enums.SituacaoVeiculoEnum;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;
import com.erp.veiculo.dto.VeiculoDadosIniciaisResponse;
import com.erp.veiculo.dto.VeiculoFiltroForm;
import com.erp.veiculo.dto.VeiculoRequest;
import com.erp.veiculo.dto.VeiculoResponse;
import com.erp.veiculo.mapper.VeiculoMapeador;
import com.erp.veiculo.repository.CorRepository;
import com.erp.veiculo.repository.MarcaRepository;
import com.erp.veiculo.repository.ModeloRepository;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.veiculo.repository.VeiculoSpecification;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

@Service
@RequiredArgsConstructor
@Slf4j
public class VeiculoService {

  private static final Pattern PADRAO_PLACA_ANTIGA = Pattern.compile("^[A-Z]{3}[0-9]{4}$");
  private static final Pattern PADRAO_PLACA_MERCOSUL = Pattern.compile("^[A-Z]{3}[0-9][A-Z][0-9]{2}$");

  private final VeiculoRepository veiculoRepository;
  private final MarcaRepository marcaRepository;
  private final ModeloRepository modeloRepository;
  private final CorRepository corRepository;
  private final ClienteRepository clienteRepository;
  private final VendaRepository vendaRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(VeiculoFiltroForm filtro, Pageable pageable) {
    Long empresaId = obterEmpresaAtivaId();
    Pageable paginacao = pageable;
    if (filtro != null) {
      paginacao = filtro.toPageable(pageable);
    }

    ClienteMapeador clienteMapeador = new ClienteMapeador(
        ClienteMapeador.ID,
        ClienteMapeador.TIPO_PESSOA,
        ClienteMapeador.NOME_RAZAO_SOCIAL
    );
    VeiculoMapeador mapeador = new VeiculoMapeador(
        clienteMapeador,
        VeiculoMapeador.ID,
        VeiculoMapeador.TIPO,
        VeiculoMapeador.PLACA,
        VeiculoMapeador.MARCA_NOME,
        VeiculoMapeador.MODELO_NOME,
        VeiculoMapeador.ANO_FABRICACAO,
        VeiculoMapeador.COR_NOME,
        VeiculoMapeador.CLIENTES
    );

    return mapeador.mapearPagina(
        veiculoRepository.findAll(VeiculoSpecification.comFiltros(empresaId, filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<Map<String, Object>> buscarPorTermo(String termo, Integer limite) {
    Long empresaId = obterEmpresaAtivaId();
    String termoLimpo = "";
    if (termo != null) {
      termoLimpo = termo.trim();
    }
    if (termoLimpo.length() < 2) {
      return List.of();
    }

    int limiteEfetivo = 50;
    if (limite != null) {
      limiteEfetivo = Math.min(Math.max(limite, 1), 50);
    }

    VeiculoFiltroForm filtro = VeiculoFiltroForm.builder()
        .termo(termoLimpo)
        .situacoes(List.of(SituacaoVeiculoEnum.ATIVO.getCodigo()))
        .build();

    Page<Veiculo> pagina = veiculoRepository.findAll(
        VeiculoSpecification.comFiltros(empresaId, filtro),
        PageRequest.of(0, limiteEfetivo, Sort.by(Sort.Direction.ASC, "placa"))
    );

    ClienteMapeador clienteMapeador = new ClienteMapeador(
        ClienteMapeador.ID,
        ClienteMapeador.TIPO_PESSOA,
        ClienteMapeador.DOCUMENTO,
        ClienteMapeador.NOME_RAZAO_SOCIAL,
        ClienteMapeador.SITUACAO
    );
    VeiculoMapeador mapeador = new VeiculoMapeador(
        clienteMapeador,
        VeiculoMapeador.ID,
        VeiculoMapeador.PLACA,
        VeiculoMapeador.TIPO,
        VeiculoMapeador.MARCA_NOME,
        VeiculoMapeador.MODELO_NOME,
        VeiculoMapeador.ANO_FABRICACAO,
        VeiculoMapeador.COR_NOME,
        VeiculoMapeador.CLIENTES
    );

    return mapeador.mapearLista(pagina.getContent());
  }

  @Transactional(readOnly = true)
  public VeiculoResponse buscarPorId(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Veiculo veiculo = veiculoRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Veículo não encontrado com ID: " + id));
    long totalVendas = vendaRepository.countByVeiculoIdAndEmpresaId(veiculo.getId(), empresaId);
    return VeiculoResponse.fromEntity(veiculo, totalVendas);
  }

  @Transactional
  public VeiculoResponse criar(VeiculoRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    String placaNormalizada = normalizarPlaca(request.getPlaca());
    TipoPlacaEnum tipoPlaca = resolverTipoPlaca(placaNormalizada, request.getTipo());
    String placaAnterior = resolverPlacaAnteriorCriacao(request.getPlacaAnterior(), tipoPlaca);

    if (veiculoRepository.existsByEmpresaIdAndPlaca(empresaId, placaNormalizada)) {
      throw new BusinessException("Já existe um veículo cadastrado com a placa " + placaNormalizada + " nesta empresa.");
    }

    Marca marca = buscarMarcaOpcional(request.getMarcaId());
    Modelo modelo = buscarModeloOpcionalCompativel(request.getModeloId(), marca);
    Cor cor = buscarCorOpcional(request.getCorId());
    List<Cliente> clientesVinculados = validarEBuscarClientes(request.getClienteIds(), empresaId);

    Veiculo veiculo = Veiculo.builder()
        .empresaId(empresaId)
        .placa(placaNormalizada)
        .placaAnterior(placaAnterior)
        .tipo(tipoPlaca)
        .marca(marca)
        .modelo(modelo)
        .anoFabricacao(request.getAnoFabricacao())
        .cor(cor)
        .situacao(SituacaoVeiculoEnum.ATIVO)
        .build();

    for (Cliente cliente : clientesVinculados) {
      veiculo.adicionarCliente(cliente);
    }

    Veiculo salvo = veiculoRepository.save(veiculo);
    log.info("Veículo cadastrado com sucesso: ID={}, Placa={}, EmpresaID={}", salvo.getId(), salvo.getPlaca(), empresaId);
    return VeiculoResponse.fromEntity(salvo);
  }

  @Transactional
  public VeiculoResponse atualizar(Long id, VeiculoRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    Veiculo veiculo = veiculoRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Veículo não encontrado com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(veiculo.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String novaPlaca = normalizarPlaca(request.getPlaca());
    TipoPlacaEnum novoTipo = resolverTipoPlaca(novaPlaca, request.getTipo());

    if (veiculoRepository.existsByEmpresaIdAndPlacaAndIdNot(empresaId, novaPlaca, id)) {
      throw new BusinessException("Já existe outro veículo cadastrado com a placa " + novaPlaca + " nesta empresa.");
    }

    String placaAnterior = resolverPlacaAnteriorAtualizacao(veiculo, novaPlaca, novoTipo, request.getPlacaAnterior());
    Marca marca = buscarMarcaOpcional(request.getMarcaId());
    Modelo modelo = buscarModeloOpcionalCompativel(request.getModeloId(), marca);
    Cor cor = buscarCorOpcional(request.getCorId());
    List<Cliente> clientesVinculados = validarEBuscarClientes(request.getClienteIds(), empresaId);

    veiculo.setPlaca(novaPlaca);
    veiculo.setPlacaAnterior(placaAnterior);
    veiculo.setTipo(novoTipo);
    veiculo.setMarca(marca);
    veiculo.setModelo(modelo);
    veiculo.setAnoFabricacao(request.getAnoFabricacao());
    veiculo.setCor(cor);

    veiculo.getClientes().clear();
    veiculoRepository.flush();
    for (Cliente cliente : clientesVinculados) {
      veiculo.adicionarCliente(cliente);
    }

    Veiculo atualizado = veiculoRepository.save(veiculo);
    log.info("Veículo atualizado com sucesso: ID={}, Placa={}, EmpresaID={}", atualizado.getId(), atualizado.getPlaca(), empresaId);
    return VeiculoResponse.fromEntity(atualizado);
  }

  @Transactional
  public VeiculoResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoVeiculoEnum situacaoEnum = SituacaoVeiculoEnum.fromValor(novaSituacao);
    if (situacaoEnum == null) {
      throw new BusinessException("A situação deve ser ATIVO (1) ou INATIVO (2)");
    }

    Long empresaId = obterEmpresaAtivaId();
    Veiculo veiculo = veiculoRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Veículo não encontrado com ID: " + id));

    if (SituacaoVeiculoEnum.INATIVO.equals(situacaoEnum)
        && vendaRepository.existsByVeiculoIdAndStatus(id, StatusVendaEnum.ORCAMENTO)) {
      throw new BusinessException("Não é possível inativar este veículo pois existe venda/orçamento em andamento vinculado a ele.");
    }

    veiculo.setSituacao(situacaoEnum);
    Veiculo salvo = veiculoRepository.save(veiculo);
    log.info("Situação do veículo ID={} alterada para: {}", id, salvo.getSituacao());
    return VeiculoResponse.fromEntity(salvo);
  }

  @Transactional
  public void deletar(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Veiculo veiculo = veiculoRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Veículo não encontrado com ID: " + id));

    if (vendaRepository.existsByVeiculoId(id)) {
      throw new BusinessException("Não é possível excluir este veículo pois existem vendas/orçamentos vinculados a ele. Utilize a inativação.");
    }

    veiculoRepository.delete(veiculo);
    log.info("Veículo ID={} da empresa ID={} excluído com sucesso", id, empresaId);
  }

  @Transactional(readOnly = true)
  public VeiculoDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoVeiculoEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    List<OpcaoSelectDto> tiposPlaca = Arrays.stream(TipoPlacaEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    return VeiculoDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .tiposPlaca(tiposPlaca)
        .build();
  }

  private String normalizarPlaca(String placa) {
    if (placa == null) {
      throw new BusinessException("A placa do veículo é obrigatória.");
    }
    String limpa = placa.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
    if (limpa.length() != 7) {
      throw new BusinessException("A placa deve conter exatamente 7 caracteres (sem hífen).");
    }
    return limpa;
  }

  private TipoPlacaEnum resolverTipoPlaca(String placaNormalizada, String tipoInformado) {
    TipoPlacaEnum tipoDetectado = null;
    if (PADRAO_PLACA_ANTIGA.matcher(placaNormalizada).matches()) {
      tipoDetectado = TipoPlacaEnum.ANTIGO;
    } else if (PADRAO_PLACA_MERCOSUL.matcher(placaNormalizada).matches()) {
      tipoDetectado = TipoPlacaEnum.MERCOSUL;
    }

    if (tipoDetectado == null) {
      throw new BusinessException("Placa inválida. Utilize o padrão antigo (ABC1234) ou Mercosul (ABC1D23).");
    }

    if (tipoInformado == null || tipoInformado.trim().isEmpty()) {
      throw new BusinessException("O tipo da placa é obrigatório.");
    }

    TipoPlacaEnum tipoSolicitado = TipoPlacaEnum.fromValor(tipoInformado);
    if (tipoSolicitado == null) {
      throw new BusinessException("Tipo de placa inválido. Deve ser ANTIGO ou MERCOSUL.");
    }
    if (!tipoDetectado.equals(tipoSolicitado)) {
      throw new BusinessException("O formato da placa (" + placaNormalizada + ") não corresponde ao tipo selecionado (" + tipoSolicitado.getCodigo() + ").");
    }

    return tipoDetectado;
  }

  private String validarPlacaAnterior(String placaAnteriorInformada) {
    if (placaAnteriorInformada == null || placaAnteriorInformada.trim().isEmpty()) {
      return null;
    }
    String placaAntLimpa = normalizarPlaca(placaAnteriorInformada);
    if (!PADRAO_PLACA_ANTIGA.matcher(placaAntLimpa).matches()
        && !PADRAO_PLACA_MERCOSUL.matcher(placaAntLimpa).matches()) {
      throw new BusinessException("A placa anterior deve seguir o padrão antigo (ABC1234) ou Mercosul (ABC1D23).");
    }
    return placaAntLimpa;
  }

  private String resolverPlacaAnteriorCriacao(String placaAnteriorInformada, TipoPlacaEnum tipoAtual) {
    return validarPlacaAnterior(placaAnteriorInformada);
  }

  private String resolverPlacaAnteriorAtualizacao(
      Veiculo veiculoAtual,
      String novaPlaca,
      TipoPlacaEnum novoTipo,
      String placaAnteriorInformada) {

    boolean converteuParaMercosul = TipoPlacaEnum.ANTIGO.equals(veiculoAtual.getTipo())
        && TipoPlacaEnum.MERCOSUL.equals(novoTipo)
        && !novaPlaca.equals(veiculoAtual.getPlaca());

    if (converteuParaMercosul) {
      return veiculoAtual.getPlaca();
    }

    return validarPlacaAnterior(placaAnteriorInformada);
  }

  private Marca buscarMarcaOpcional(Long marcaId) {
    if (marcaId == null) {
      return null;
    }
    return marcaRepository.findById(marcaId)
        .orElseThrow(() -> new BusinessException("Marca não encontrada com ID: " + marcaId));
  }

  private Modelo buscarModeloOpcionalCompativel(Long modeloId, Marca marca) {
    if (modeloId == null) {
      return null;
    }
    Modelo modelo = modeloRepository.findById(modeloId)
        .orElseThrow(() -> new BusinessException("Modelo não encontrado com ID: " + modeloId));
    if (marca != null && (modelo.getMarca() == null || !modelo.getMarca().getId().equals(marca.getId()))) {
      throw new BusinessException("O modelo selecionado não pertence à marca informada.");
    }
    return modelo;
  }

  private Cor buscarCorOpcional(Long corId) {
    if (corId == null) {
      return null;
    }
    return corRepository.findById(corId)
        .orElseThrow(() -> new BusinessException("Cor não encontrada com ID: " + corId));
  }

  private List<Cliente> validarEBuscarClientes(List<Long> clienteIds, Long empresaId) {
    if (clienteIds == null || clienteIds.isEmpty()) {
      throw new BusinessException("É obrigatório vincular pelo menos um cliente ao veículo.");
    }

    Set<Long> idsVistos = new HashSet<>();
    List<Cliente> clientes = new ArrayList<>();

    for (Long clienteId : clienteIds) {
      if (clienteId == null) {
        throw new BusinessException("Cliente inválido na lista de vínculos.");
      }
      if (!idsVistos.add(clienteId)) {
        throw new BusinessException("Não é permitido vincular o mesmo cliente mais de uma vez para a mesma placa.");
      }
      Cliente cliente = clienteRepository.findByIdAndEmpresaId(clienteId, empresaId)
          .orElseThrow(() -> new BusinessException("Cliente ID " + clienteId + " não encontrado na empresa ativa."));
      clientes.add(cliente);
    }

    return clientes;
  }

  private Long obterEmpresaAtivaId() {
    Long empresaId = TenantContext.getTenantId();
    if (empresaId == null) {
      throw new BusinessException("Nenhuma empresa ativa identificada na sessão");
    }
    return empresaId;
  }
}
