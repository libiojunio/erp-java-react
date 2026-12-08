package com.erp.comum;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.enums.SituacaoClienteEnum;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.mapper.ClienteMapeador;
import com.erp.comum.context.ContextoErp;
import com.erp.comum.mapper.AbstractMapeador;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.mapper.EmpresaMapeador;
import com.erp.veiculo.domain.Cor;
import com.erp.veiculo.domain.Marca;
import com.erp.veiculo.domain.Modelo;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.domain.enums.SituacaoVeiculoEnum;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;
import com.erp.veiculo.mapper.VeiculoMapeador;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class MapeadorTest {

  @Test
  @DisplayName("Deve mapear somente os campos configurados no VeiculoMapeador e submapeador de clientes")
  void deveMapearSomenteCamposConfiguradosDoVeiculo() {
    Marca marca = Marca.builder().id(1L).nome("Toyota").build();
    Modelo modelo = Modelo.builder().id(2L).marca(marca).nome("Corolla").build();
    Cor cor = Cor.builder().id(3L).nome("Prata").build();

    Cliente cliente = Cliente.builder()
        .id(10L)
        .empresaId(1L)
        .tipoPessoa(TipoPessoaEnum.PF)
        .documento("12345678909")
        .nomeRazaoSocial("João da Silva")
        .situacao(SituacaoClienteEnum.ATIVO)
        .build();

    Veiculo veiculo = Veiculo.builder()
        .id(50L)
        .empresaId(1L)
        .tipo(TipoPlacaEnum.MERCOSUL)
        .placa("ABC1D23")
        .placaAnterior("ABC1234")
        .marca(marca)
        .modelo(modelo)
        .anoFabricacao(2024)
        .cor(cor)
        .situacao(SituacaoVeiculoEnum.ATIVO)
        .build();
    veiculo.adicionarCliente(cliente);

    VeiculoMapeador mapeador = new VeiculoMapeador(
        new ClienteMapeador(
            ClienteMapeador.ID,
            ClienteMapeador.TIPO_PESSOA,
            ClienteMapeador.NOME_RAZAO_SOCIAL
        ),
        VeiculoMapeador.ID,
        VeiculoMapeador.TIPO,
        VeiculoMapeador.PLACA,
        VeiculoMapeador.MARCA_NOME,
        VeiculoMapeador.MODELO_NOME,
        VeiculoMapeador.ANO_FABRICACAO,
        VeiculoMapeador.COR_NOME,
        VeiculoMapeador.CLIENTES
    );

    ContextoErp contexto = ContextoErp.builder()
        .empresaAtivaId(1L)
        .usuarioEmail("admin@erp.com")
        .perfis(Set.of("ROLE_ADMIN"))
        .build();

    Map<String, Object> resultado = mapeador.mapear(contexto, veiculo);

    assertEquals(8, resultado.size());
    assertEquals(50L, resultado.get(VeiculoMapeador.ID));
    assertEquals("MERCOSUL", resultado.get(VeiculoMapeador.TIPO));
    assertEquals("ABC1D23", resultado.get(VeiculoMapeador.PLACA));
    assertEquals("Toyota", resultado.get(VeiculoMapeador.MARCA_NOME));
    assertEquals("Corolla", resultado.get(VeiculoMapeador.MODELO_NOME));
    assertEquals(2024, resultado.get(VeiculoMapeador.ANO_FABRICACAO));
    assertEquals("Prata", resultado.get(VeiculoMapeador.COR_NOME));
    assertFalse(resultado.containsKey(VeiculoMapeador.PLACA_ANTERIOR));
    assertFalse(resultado.containsKey(VeiculoMapeador.SITUACAO));

    @SuppressWarnings("unchecked")
    List<Map<String, Object>> clientes = (List<Map<String, Object>>) resultado.get(VeiculoMapeador.CLIENTES);
    assertEquals(1, clientes.size());
    assertEquals(3, clientes.get(0).size());
    assertEquals(10L, clientes.get(0).get(ClienteMapeador.ID));
    assertEquals("PF", clientes.get(0).get(ClienteMapeador.TIPO_PESSOA));
    assertEquals("João da Silva", clientes.get(0).get(ClienteMapeador.NOME_RAZAO_SOCIAL));
    assertFalse(clientes.get(0).containsKey(ClienteMapeador.DOCUMENTO));
  }

  @Test
  @DisplayName("Deve permitir tratar campo consultando outros dados da entidade e contexto")
  void deveTratarCampoComAcessoAoContextoEEntidade() {
    Empresa empresa = Empresa.builder()
        .id(7L)
        .razaoSocial("Empresa Exemplo")
        .cnpj("12345678000195")
        .situacao(SituacaoEmpresaEnum.ATIVO)
        .build();

    AbstractMapeador<Empresa> mapeador = new AbstractMapeador<>("resumoContextual") {
      {
        add("resumoContextual", (ctx, emp) -> {
          if (ctx.possuiPerfil("ROLE_ADMIN") && emp.getId().equals(ctx.getEmpresaAtivaId())) {
            return emp.getRazaoSocial() + " [ATIVA]";
          }
          return emp.getRazaoSocial();
        });
      }
    };

    ContextoErp contexto = ContextoErp.builder()
        .empresaAtivaId(7L)
        .usuarioEmail("admin@erp.com")
        .perfis(Set.of("ROLE_ADMIN"))
        .build();

    Map<String, Object> resultado = mapeador.mapear(contexto, empresa);
    assertEquals("Empresa Exemplo [ATIVA]", resultado.get("resumoContextual"));
  }

  @Test
  @DisplayName("Deve falhar ao configurar campo inexistente no mapeador")
  void deveFalharQuandoCampoNaoEstiverRegistrado() {
    Empresa empresa = Empresa.builder().id(1L).razaoSocial("Teste").build();
    EmpresaMapeador mapeador = new EmpresaMapeador("campoInexistente");

    assertThrows(IllegalArgumentException.class, () -> mapeador.mapear(empresa));
  }

  @Test
  @DisplayName("Deve retornar somente o campo id quando nenhum campo for informado no construtor do mapeador")
  void deveRetornarSomenteIdQuandoNenhumCampoForInformado() {
    Empresa empresa = Empresa.builder()
        .id(42L)
        .razaoSocial("Empresa Padrão")
        .cnpj("12345678000195")
        .situacao(SituacaoEmpresaEnum.ATIVO)
        .build();

    EmpresaMapeador mapeador = new EmpresaMapeador();
    Map<String, Object> resultado = mapeador.mapear(empresa);

    assertEquals(1, resultado.size());
    assertEquals(42L, resultado.get(EmpresaMapeador.ID));
    assertFalse(resultado.containsKey(EmpresaMapeador.RAZAO_SOCIAL));
    assertFalse(resultado.containsKey(EmpresaMapeador.CNPJ));
  }
}
