package com.erp.veiculo.validation;

import com.erp.comum.exception.BusinessException;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;

import java.util.regex.Pattern;

/**
 * Regras de normalização e validação de placas automotivas (padrão antigo e Mercosul).
 */
public final class VeiculoPlacaHelper {

  private static final Pattern PADRAO_PLACA_ANTIGA = Pattern.compile("^[A-Z]{3}[0-9]{4}$");
  private static final Pattern PADRAO_PLACA_MERCOSUL = Pattern.compile("^[A-Z]{3}[0-9][A-Z][0-9]{2}$");

  private VeiculoPlacaHelper() {
  }

  public static String normalizarPlaca(String placa) {
    if (placa == null) {
      throw new BusinessException("A placa do veículo é obrigatória.");
    }
    String limpa = placa.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
    if (limpa.length() != 7) {
      throw new BusinessException("A placa deve conter exatamente 7 caracteres (sem hífen).");
    }
    return limpa;
  }

  public static TipoPlacaEnum resolverTipoPlaca(String placaNormalizada, String tipoInformado) {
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

  public static String validarPlacaAnterior(String placaAnteriorInformada) {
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

  public static String resolverPlacaAnteriorAtualizacao(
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
}
