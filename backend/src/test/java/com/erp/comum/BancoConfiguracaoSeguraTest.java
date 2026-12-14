package com.erp.comum;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.config.YamlMapFactoryBean;
import org.springframework.core.io.ClassPathResource;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.*;

class BancoConfiguracaoSeguraTest {

  private static final Pattern PADRAO_MIGRATION_VERSIONADA =
      Pattern.compile("^V(\\d+)__([a-zA-Z0-9_]+)\\.sql$");

  @Test
  void devePermitirApenasMigrationsVersionadasComVersoesUnicas() throws Exception {
    Path pastaMigrations = Paths.get("src/main/resources/db/migration");
    assertTrue(Files.isDirectory(pastaMigrations), "Diretório de migrations deve existir");

    Set<Integer> versoes = new HashSet<>();
    try (Stream<Path> arquivos = Files.list(pastaMigrations)) {
      List<Path> lista = arquivos.filter(Files::isRegularFile).sorted().toList();
      assertFalse(lista.isEmpty(), "Deve existir ao menos uma migration");

      for (Path arquivo : lista) {
        String nome = arquivo.getFileName().toString();
        Matcher matcher = PADRAO_MIGRATION_VERSIONADA.matcher(nome);
        assertTrue(
            matcher.matches(),
            "Migration inválida (apenas versionadas V<N>__nome.sql são permitidas, nunca R__ repetível): " + nome
        );
        int versao = Integer.parseInt(matcher.group(1));
        assertTrue(versoes.add(versao), "Versão de migration duplicada encontrada: V" + versao);
      }
    }
  }

  @Test
  void deveBloquearAlteracaoAutomaticaDeBancoEMigrationsRepetidasEmDevEProd() {
    Map<String, Object> baseYaml = carregarYaml("application.yml");
    assertEquals(Boolean.FALSE, obterValor(baseYaml, "spring.jpa.generate-ddl"));

    for (String arquivo : List.of("application-dev.yml", "application-prod.yml")) {
      Map<String, Object> yaml = carregarYaml(arquivo);

      assertEquals(
          Boolean.FALSE,
          obterValor(yaml, "spring.jpa.generate-ddl"),
          arquivo + " deve manter generate-ddl=false"
      );
      assertEquals(
          "validate",
          obterValor(yaml, "spring.jpa.hibernate.ddl-auto"),
          arquivo + " deve manter ddl-auto=validate para nunca alterar o banco via @Entity"
      );
      assertEquals(Boolean.TRUE, obterValor(yaml, "spring.flyway.enabled"), arquivo);
      assertEquals(Boolean.TRUE, obterValor(yaml, "spring.flyway.validate-on-migrate"), arquivo);
      assertEquals(Boolean.FALSE, obterValor(yaml, "spring.flyway.out-of-order"), arquivo);
      assertEquals(Boolean.TRUE, obterValor(yaml, "spring.flyway.clean-disabled"), arquivo);
    }
  }

  private Map<String, Object> carregarYaml(String caminho) {
    YamlMapFactoryBean factory = new YamlMapFactoryBean();
    factory.setResources(new ClassPathResource(caminho));
    Map<String, Object> map = factory.getObject();
    assertNotNull(map, "Não foi possível carregar " + caminho);
    return map;
  }

  @SuppressWarnings("unchecked")
  private Object obterValor(Map<String, Object> raiz, String caminho) {
    Object atual = raiz;
    for (String parte : caminho.split("\\.")) {
      assertInstanceOf(Map.class, atual, "Caminho ausente no YAML: " + caminho);
      atual = ((Map<String, Object>) atual).get(parte);
    }
    return atual;
  }
}
