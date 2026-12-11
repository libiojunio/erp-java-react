package com.erp.inicio.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InicioResumoResponse {

  private long clientesCadastradosHoje;
  private long veiculosCadastradosHoje;
  private long vendasRealizadasHoje;
  private List<InicioItemEstoqueResponse> itensEstoqueAlteradosHoje;
}
