package com.erp.comum.mapper;

import com.erp.comum.context.ContextoErp;
import org.springframework.data.domain.Page;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.BiFunction;

/**
 * Classe base abstrata para mapeadores dinâmicos de entidades.
 * Permite registrar extratores por constante de campo (com acesso ao ContextoErp e à entidade)
 * e configurar no construtor apenas os campos que devem ser retornados.
 * Quando nenhum campo for informado, retorna somente o campo padrão "id".
 */
public abstract class AbstractMapeador<T> {

  public static final String CAMPO_PADRAO_ID = "id";

  private final Map<String, BiFunction<ContextoErp, T, Object>> extratores = new LinkedHashMap<>();
  private final Set<String> camposSelecionados;

  protected AbstractMapeador(String... campos) {
    if (campos != null && campos.length > 0) {
      this.camposSelecionados = new LinkedHashSet<>(Arrays.asList(campos));
    } else {
      this.camposSelecionados = Set.of(CAMPO_PADRAO_ID);
    }
  }

  protected AbstractMapeador(Collection<String> campos) {
    if (campos != null && !campos.isEmpty()) {
      this.camposSelecionados = new LinkedHashSet<>(campos);
    } else {
      this.camposSelecionados = Set.of(CAMPO_PADRAO_ID);
    }
  }

  protected void add(String campo, BiFunction<ContextoErp, T, Object> extrator) {
    if (campo == null || campo.isBlank() || extrator == null) {
      throw new IllegalArgumentException("O nome do campo e a função extratora são obrigatórios.");
    }
    extratores.put(campo, extrator);
  }

  public Map<String, Object> mapear(T entidade) {
    return mapear(ContextoErp.atual(), entidade);
  }

  public Map<String, Object> mapear(ContextoErp contexto, T entidade) {
    if (entidade == null) {
      return null;
    }

    ContextoErp contextoEfetivo = contexto;
    if (contextoEfetivo == null) {
      contextoEfetivo = ContextoErp.atual();
    }

    Map<String, Object> resultado = new LinkedHashMap<>();
    for (String campo : camposSelecionados) {
      BiFunction<ContextoErp, T, Object> extrator = extratores.get(campo);
      if (extrator == null) {
        throw new IllegalArgumentException("Campo '" + campo + "' não registrado no mapeador " + getClass().getSimpleName());
      }
      resultado.put(campo, extrator.apply(contextoEfetivo, entidade));
    }

    return resultado;
  }

  public List<Map<String, Object>> mapearLista(Collection<T> entidades) {
    return mapearLista(ContextoErp.atual(), entidades);
  }

  public List<Map<String, Object>> mapearLista(ContextoErp contexto, Collection<T> entidades) {
    if (entidades == null) {
      return List.of();
    }
    ContextoErp contextoEfetivo = contexto;
    if (contextoEfetivo == null) {
      contextoEfetivo = ContextoErp.atual();
    }

    List<Map<String, Object>> lista = new ArrayList<>(entidades.size());
    for (T entidade : entidades) {
      Map<String, Object> item = mapear(contextoEfetivo, entidade);
      if (item != null) {
        lista.add(item);
      }
    }
    return lista;
  }

  public Page<Map<String, Object>> mapearPagina(Page<T> pagina) {
    return mapearPagina(ContextoErp.atual(), pagina);
  }

  public Page<Map<String, Object>> mapearPagina(ContextoErp contexto, Page<T> pagina) {
    ContextoErp contextoEfetivo = contexto;
    if (contextoEfetivo == null) {
      contextoEfetivo = ContextoErp.atual();
    }
    ContextoErp ctxFinal = contextoEfetivo;
    return pagina.map(entidade -> mapear(ctxFinal, entidade));
  }
}
