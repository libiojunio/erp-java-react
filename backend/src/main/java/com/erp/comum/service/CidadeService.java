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
import java.util.Collection;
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

    private static final String URL_IBGE_TODOS_MUNICIPIOS =
            "https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome";

    private static final String URL_IBGE_MUNICIPIOS_POR_UF =
            "https://servicodados.ibge.gov.br/api/v1/localidades/estados/{uf}/municipios?orderBy=nome";

    private final EmpresaRepository empresaRepository;
    private final ClienteRepository clienteRepository;

    private final Map<String, List<OpcaoSelectDto>> cachePorUf = new ConcurrentHashMap<>();
    private volatile List<OpcaoSelectDto> cacheTodasCidades;
    private final RestClient restClient = criarRestClient();

    private static RestClient criarRestClient() {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(8000);
        requestFactory.setReadTimeout(8000);
        return RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    @Transactional(readOnly = true)
    public List<OpcaoSelectDto> listarCidades(String uf, List<String> ufs) {
        Set<String> ufsSolicitadas = coletarUfsValidas(uf, ufs);
        if (ufsSolicitadas.isEmpty()) {
            return obterTodasCidades();
        }

        if (ufsSolicitadas.size() == 1) {
            String ufUnica = ufsSolicitadas.iterator().next();
            return obterCidadesPorUf(ufUnica);
        }

        Set<String> nomesOrdenados = criarTreeSetPtBr();
        for (String ufItem : ufsSolicitadas) {
            List<OpcaoSelectDto> opcoesUf = obterCidadesPorUf(ufItem);
            for (OpcaoSelectDto opcao : opcoesUf) {
                nomesOrdenados.add(opcao.getDescricao());
            }
        }

        return converterParaOpcoes(nomesOrdenados);
    }

    private List<OpcaoSelectDto> obterTodasCidades() {
        List<OpcaoSelectDto> emCache = cacheTodasCidades;
        if (emCache != null && !emCache.isEmpty()) {
            return emCache;
        }

        List<OpcaoSelectDto> viaIbge = buscarMunicipiosIbgePorUrl(URL_IBGE_TODOS_MUNICIPIOS, null);
        if (!viaIbge.isEmpty()) {
            cacheTodasCidades = viaIbge;
            return viaIbge;
        }

        return buscarFallbackBancoDados(null);
    }

    private List<OpcaoSelectDto> obterCidadesPorUf(String ufNormalizada) {
        List<OpcaoSelectDto> emCache = cachePorUf.get(ufNormalizada);
        if (emCache != null && !emCache.isEmpty()) {
            return emCache;
        }

        List<OpcaoSelectDto> viaIbge = buscarMunicipiosIbgePorUrl(URL_IBGE_MUNICIPIOS_POR_UF, ufNormalizada);
        if (!viaIbge.isEmpty()) {
            cachePorUf.put(ufNormalizada, viaIbge);
            return viaIbge;
        }

        return buscarFallbackBancoDados(ufNormalizada);
    }

    private List<OpcaoSelectDto> buscarMunicipiosIbgePorUrl(String url, String uf) {
        try {
            RestClient.RequestHeadersSpec<?> spec;
            if (uf != null) {
                spec = restClient.get().uri(url, uf);
            } else {
                spec = restClient.get().uri(url);
            }

            List<IbgeMunicipioDto> municipios = spec
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<IbgeMunicipioDto>>() {});

            if (municipios == null || municipios.isEmpty()) {
                return List.of();
            }

            Set<String> nomesOrdenados = criarTreeSetPtBr();
            for (IbgeMunicipioDto item : municipios) {
                if (item != null && item.getNome() != null && !item.getNome().trim().isEmpty()) {
                    nomesOrdenados.add(item.getNome().trim());
                }
            }

            return converterParaOpcoes(nomesOrdenados);
        } catch (Exception ex) {
            log.warn("Falha ao consultar municípios (UF={}) no IBGE: {}", uf, ex.getMessage());
            return List.of();
        }
    }

    private List<OpcaoSelectDto> buscarFallbackBancoDados(String uf) {
        Set<String> nomes = criarTreeSetPtBr();

        List<String> deEmpresas;
        List<String> deClientes;
        if (uf != null) {
            deEmpresas = empresaRepository.buscarCidadesDistintasPorUf(uf);
            deClientes = clienteRepository.buscarCidadesDistintasPorUf(uf);
        } else {
            deEmpresas = empresaRepository.buscarTodasCidadesDistintas();
            deClientes = clienteRepository.buscarTodasCidadesDistintas();
        }

        adicionarNomesValidos(nomes, deEmpresas);
        adicionarNomesValidos(nomes, deClientes);

        return converterParaOpcoes(nomes);
    }

    private void adicionarNomesValidos(Set<String> destino, List<String> origem) {
        for (String cidade : origem) {
            if (cidade != null && !cidade.trim().isEmpty()) {
                destino.add(cidade.trim());
            }
        }
    }

    private Set<String> criarTreeSetPtBr() {
        Collator collator = Collator.getInstance(Locale.of("pt", "BR"));
        collator.setStrength(Collator.PRIMARY);
        return new TreeSet<>(collator);
    }

    private List<OpcaoSelectDto> converterParaOpcoes(Collection<String> nomes) {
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
