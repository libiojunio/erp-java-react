package com.erp.comum.service;

import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.domain.enums.UfEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.empresa.repository.EmpresaRepository;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.text.Collator;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CidadeService {

    private static final String URL_IBGE_MUNICIPIOS =
            "https://servicodados.ibge.gov.br/api/v1/localidades/estados/{uf}/municipios?orderBy=nome";

    private final EmpresaRepository empresaRepository;
    private final ClienteRepository clienteRepository;

    private final Map<String, List<OpcaoSelectDto>> cachePorUf = new ConcurrentHashMap<>();
    private final RestClient restClient = criarRestClient();

    private static RestClient criarRestClient() {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(5000);
        requestFactory.setReadTimeout(5000);
        return RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    @Transactional(readOnly = true)
    public List<OpcaoSelectDto> listarCidades(String uf, List<String> ufs) {
        Set<String> ufsSolicitadas = coletarUfsValidas(uf, ufs);
        if (ufsSolicitadas.isEmpty()) {
            throw new BusinessException("É obrigatório informar ao menos uma UF para consultar as cidades.");
        }

        if (ufsSolicitadas.size() == 1) {
            String ufUnica = ufsSolicitadas.iterator().next();
            return obterCidadesPorUf(ufUnica);
        }

        Collator collator = Collator.getInstance(Locale.of("pt", "BR"));
        collator.setStrength(Collator.PRIMARY);
        Set<String> nomesOrdenados = new TreeSet<>(collator);

        for (String ufItem : ufsSolicitadas) {
            List<OpcaoSelectDto> opcoesUf = obterCidadesPorUf(ufItem);
            for (OpcaoSelectDto opcao : opcoesUf) {
                nomesOrdenados.add(opcao.getDescricao());
            }
        }

        return nomesOrdenados.stream()
                .map(nome -> new OpcaoSelectDto(nome, nome))
                .collect(Collectors.toList());
    }

    private List<OpcaoSelectDto> obterCidadesPorUf(String ufNormalizada) {
        List<OpcaoSelectDto> emCache = cachePorUf.get(ufNormalizada);
        if (emCache != null && !emCache.isEmpty()) {
            return emCache;
        }

        List<OpcaoSelectDto> viaIbge = buscarMunicipiosIbge(ufNormalizada);
        if (!viaIbge.isEmpty()) {
            cachePorUf.put(ufNormalizada, viaIbge);
            return viaIbge;
        }

        return buscarFallbackBancoDados(ufNormalizada);
    }

    private List<OpcaoSelectDto> buscarMunicipiosIbge(String uf) {
        try {
            List<IbgeMunicipioDto> municipios = restClient.get()
                    .uri(URL_IBGE_MUNICIPIOS, uf)
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<IbgeMunicipioDto>>() {});

            if (municipios == null || municipios.isEmpty()) {
                return List.of();
            }

            Collator collator = Collator.getInstance(Locale.of("pt", "BR"));
            collator.setStrength(Collator.PRIMARY);
            Set<String> nomesOrdenados = new TreeSet<>(collator);

            for (IbgeMunicipioDto item : municipios) {
                if (item != null && item.getNome() != null && !item.getNome().trim().isEmpty()) {
                    nomesOrdenados.add(item.getNome().trim());
                }
            }

            return nomesOrdenados.stream()
                    .map(nome -> new OpcaoSelectDto(nome, nome))
                    .collect(Collectors.toList());
        } catch (Exception ex) {
            log.warn("Falha ao consultar municípios da UF {} no IBGE: {}", uf, ex.getMessage());
            return List.of();
        }
    }

    private List<OpcaoSelectDto> buscarFallbackBancoDados(String uf) {
        Collator collator = Collator.getInstance(Locale.of("pt", "BR"));
        collator.setStrength(Collator.PRIMARY);
        Set<String> nomes = new TreeSet<>(collator);

        List<String> deEmpresas = empresaRepository.buscarCidadesDistintasPorUf(uf);
        for (String cidade : deEmpresas) {
            if (cidade != null && !cidade.trim().isEmpty()) {
                nomes.add(cidade.trim());
            }
        }

        List<String> deClientes = clienteRepository.buscarCidadesDistintasPorUf(uf);
        for (String cidade : deClientes) {
            if (cidade != null && !cidade.trim().isEmpty()) {
                nomes.add(cidade.trim());
            }
        }

        return nomes.stream()
                .map(nome -> new OpcaoSelectDto(nome, nome))
                .collect(Collectors.toList());
    }

    private Set<String> coletarUfsValidas(String uf, List<String> ufs) {
        List<String> candidatas = new ArrayList<>();
        if (uf != null && !uf.trim().isEmpty()) {
            candidatas.add(uf);
        }
        if (ufs != null) {
            candidatas.addAll(ufs);
        }

        Set<String> validas = new LinkedHashSet<>();
        for (String item : candidatas) {
            if (item == null || item.trim().isEmpty()) {
                continue;
            }
            String ufUpper = item.trim().toUpperCase();
            try {
                UfEnum.valueOf(ufUpper);
                validas.add(ufUpper);
            } catch (IllegalArgumentException ex) {
                throw new BusinessException("UF inválida: " + ufUpper);
            }
        }
        return validas;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class IbgeMunicipioDto {
        private String nome;
    }
}
