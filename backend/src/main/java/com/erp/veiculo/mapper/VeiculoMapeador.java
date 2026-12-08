package com.erp.veiculo.mapper;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.mapper.ClienteMapeador;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.domain.VeiculoCliente;

import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

public class VeiculoMapeador extends AbstractMapeador<Veiculo> {

  public static final String ID = "id";
  public static final String EMPRESA_ID = "empresaId";
  public static final String PLACA = "placa";
  public static final String PLACA_ANTERIOR = "placaAnterior";
  public static final String TIPO = "tipo";
  public static final String MARCA_ID = "marcaId";
  public static final String MARCA_NOME = "marcaNome";
  public static final String MODELO_ID = "modeloId";
  public static final String MODELO_NOME = "modeloNome";
  public static final String ANO_FABRICACAO = "anoFabricacao";
  public static final String COR_ID = "corId";
  public static final String COR_NOME = "corNome";
  public static final String SITUACAO = "situacao";
  public static final String VERSAO = "versao";
  public static final String CLIENTES = "clientes";
  public static final String QUANTIDADE_CLIENTES = "quantidadeClientes";
  public static final String CLIENTES_RESUMO = "clientesResumo";
  public static final String CRIADO_EM = "criadoEm";
  public static final String CRIADO_POR = "criadoPor";
  public static final String ALTERADO_EM = "alteradoEm";
  public static final String ALTERADO_POR = "alteradoPor";

  private final ClienteMapeador clienteMapeador;

  public VeiculoMapeador(String... campos) {
    this(
        new ClienteMapeador(
            ClienteMapeador.ID,
            ClienteMapeador.TIPO_PESSOA,
            ClienteMapeador.NOME_RAZAO_SOCIAL
        ),
        campos
    );
  }

  public VeiculoMapeador(ClienteMapeador clienteMapeador, String... campos) {
    super(campos);
    if (clienteMapeador != null) {
      this.clienteMapeador = clienteMapeador;
    } else {
      this.clienteMapeador = new ClienteMapeador(
          ClienteMapeador.ID,
          ClienteMapeador.TIPO_PESSOA,
          ClienteMapeador.NOME_RAZAO_SOCIAL
      );
    }
    registrarCampos();
  }

  public VeiculoMapeador(Collection<String> campos) {
    this(
        new ClienteMapeador(
            ClienteMapeador.ID,
            ClienteMapeador.TIPO_PESSOA,
            ClienteMapeador.NOME_RAZAO_SOCIAL
        ),
        campos
    );
  }

  public VeiculoMapeador(ClienteMapeador clienteMapeador, Collection<String> campos) {
    super(campos);
    if (clienteMapeador != null) {
      this.clienteMapeador = clienteMapeador;
    } else {
      this.clienteMapeador = new ClienteMapeador(
          ClienteMapeador.ID,
          ClienteMapeador.TIPO_PESSOA,
          ClienteMapeador.NOME_RAZAO_SOCIAL
      );
    }
    registrarCampos();
  }

  private void registrarCampos() {
    add(ID, (contexto, veiculo) -> veiculo.getId());
    add(EMPRESA_ID, (contexto, veiculo) -> veiculo.getEmpresaId());
    add(PLACA, (contexto, veiculo) -> veiculo.getPlaca());
    add(PLACA_ANTERIOR, (contexto, veiculo) -> veiculo.getPlacaAnterior());
    add(TIPO, (contexto, veiculo) -> EnumPersistivelUtils.extrairCodigo(veiculo.getTipo()));
    add(MARCA_ID, (contexto, veiculo) -> {
      if (veiculo.getMarca() != null) {
        return veiculo.getMarca().getId();
      }
      return null;
    });
    add(MARCA_NOME, (contexto, veiculo) -> {
      if (veiculo.getMarca() != null) {
        return veiculo.getMarca().getNome();
      }
      return null;
    });
    add(MODELO_ID, (contexto, veiculo) -> {
      if (veiculo.getModelo() != null) {
        return veiculo.getModelo().getId();
      }
      return null;
    });
    add(MODELO_NOME, (contexto, veiculo) -> {
      if (veiculo.getModelo() != null) {
        return veiculo.getModelo().getNome();
      }
      return null;
    });
    add(ANO_FABRICACAO, (contexto, veiculo) -> veiculo.getAnoFabricacao());
    add(COR_ID, (contexto, veiculo) -> {
      if (veiculo.getCor() != null) {
        return veiculo.getCor().getId();
      }
      return null;
    });
    add(COR_NOME, (contexto, veiculo) -> {
      if (veiculo.getCor() != null) {
        return veiculo.getCor().getNome();
      }
      return null;
    });
    add(SITUACAO, (contexto, veiculo) -> EnumPersistivelUtils.extrairCodigo(veiculo.getSituacao()));
    add(VERSAO, (contexto, veiculo) -> veiculo.getVersao());
    add(CLIENTES, (contexto, veiculo) -> {
      List<Cliente> ordenados = obterClientesOrdenados(veiculo);
      return clienteMapeador.mapearLista(contexto, ordenados);
    });
    add(QUANTIDADE_CLIENTES, (contexto, veiculo) -> {
      if (veiculo.getClientes() == null) {
        return 0;
      }
      return veiculo.getClientes().size();
    });
    add(CLIENTES_RESUMO, (contexto, veiculo) -> {
      return obterClientesOrdenados(veiculo).stream()
          .map(Cliente::getNomeRazaoSocial)
          .filter(Objects::nonNull)
          .collect(Collectors.joining(", "));
    });
    add(CRIADO_EM, (contexto, veiculo) -> veiculo.getCriadoEm());
    add(CRIADO_POR, (contexto, veiculo) -> veiculo.getCriadoPor());
    add(ALTERADO_EM, (contexto, veiculo) -> veiculo.getAlteradoEm());
    add(ALTERADO_POR, (contexto, veiculo) -> veiculo.getAlteradoPor());
  }

  private List<Cliente> obterClientesOrdenados(Veiculo veiculo) {
    if (veiculo.getClientes() == null) {
      return List.of();
    }
    return veiculo.getClientes().stream()
        .map(VeiculoCliente::getCliente)
        .filter(Objects::nonNull)
        .sorted(Comparator.comparing(
            Cliente::getNomeRazaoSocial,
            Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
        .collect(Collectors.toList());
  }
}
