package com.erp.cliente.repository;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.ClienteEndereco;
import com.erp.cliente.dto.ClienteFiltroForm;
import com.erp.comum.validation.CnpjValidator;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public final class ClienteSpecification {

    private ClienteSpecification() {
    }

    public static Specification<Cliente> comFiltros(Long empresaId, ClienteFiltroForm filtro) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("empresaId"), empresaId));

            if (filtro == null) {
                return cb.and(predicates.toArray(new Predicate[0]));
            }

            if (filtro.getId() != null) {
                predicates.add(cb.equal(root.get("id"), filtro.getId()));
            }

            if (filtro.getTiposPessoa() != null && !filtro.getTiposPessoa().isEmpty()) {
                List<String> tipos = normalizarLista(filtro.getTiposPessoa());
                if (!tipos.isEmpty()) {
                    predicates.add(cb.upper(root.get("tipoPessoa")).in(tipos));
                }
            }

            if (temTexto(filtro.getDocumento())) {
                String docLimpo = CnpjValidator.normalizar(filtro.getDocumento());
                if (!docLimpo.isEmpty()) {
                    predicates.add(cb.like(cb.upper(root.get("documento")), "%" + docLimpo + "%"));
                }
            }

            adicionarLike(predicates, cb, root.get("nomeRazaoSocial"), filtro.getNomeRazaoSocial());
            adicionarLike(predicates, cb, root.get("nomeFantasia"), filtro.getNomeFantasia());
            adicionarLike(predicates, cb, root.get("inscricaoEstadual"), filtro.getInscricaoEstadual());

            if (filtro.getDataNascimento() != null) {
                predicates.add(cb.equal(root.get("dataNascimento"), filtro.getDataNascimento()));
            }

            adicionarLike(predicates, cb, root.get("email"), filtro.getEmail());

            if (temTexto(filtro.getTelefone())) {
                String telLimpo = filtro.getTelefone().replaceAll("\\D", "");
                if (!telLimpo.isEmpty()) {
                    predicates.add(cb.like(root.get("telefone"), "%" + telLimpo + "%"));
                }
            }

            List<String> situacoesFiltro = new ArrayList<>();
            if (filtro.getSituacoes() != null && !filtro.getSituacoes().isEmpty()) {
                situacoesFiltro.addAll(normalizarLista(filtro.getSituacoes()));
            } else if (temTexto(filtro.getSituacao()) && !"TODOS".equalsIgnoreCase(filtro.getSituacao().trim())) {
                situacoesFiltro.add(filtro.getSituacao().trim().toUpperCase());
            }
            if (!situacoesFiltro.isEmpty()) {
                predicates.add(cb.upper(root.get("situacao")).in(situacoesFiltro));
            }

            boolean filtrarPorCidade = temTexto(filtro.getCidade());
            List<String> cidadesValidas = normalizarListaLower(filtro.getCidades());
            List<String> ufsValidas = normalizarLista(filtro.getUfs());
            if (filtrarPorCidade || !cidadesValidas.isEmpty() || !ufsValidas.isEmpty()) {
                if (query != null) {
                    query.distinct(true);
                }
                Join<Cliente, ClienteEndereco> enderecoJoin = root.join("enderecos", JoinType.LEFT);
                if (filtrarPorCidade) {
                    adicionarLike(predicates, cb, enderecoJoin.get("cidade"), filtro.getCidade());
                }
                if (!cidadesValidas.isEmpty()) {
                    predicates.add(cb.lower(enderecoJoin.get("cidade")).in(cidadesValidas));
                }
                if (!ufsValidas.isEmpty()) {
                    predicates.add(cb.upper(enderecoJoin.get("uf")).in(ufsValidas));
                }
            }

            if (temTexto(filtro.getTermo())) {
                String termo = filtro.getTermo().trim().toLowerCase();
                String termoLimpo = CnpjValidator.normalizar(filtro.getTermo());
                Predicate porRazao = cb.like(cb.lower(root.get("nomeRazaoSocial")), "%" + termo + "%");
                Predicate porFantasia = cb.like(cb.lower(root.get("nomeFantasia")), "%" + termo + "%");
                Predicate porDoc = cb.like(cb.upper(root.get("documento")), "%" + termoLimpo + "%");
                predicates.add(cb.or(porRazao, porFantasia, porDoc));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static void adicionarLike(
            List<Predicate> predicates,
            jakarta.persistence.criteria.CriteriaBuilder cb,
            jakarta.persistence.criteria.Expression<String> campo,
            String valor) {
        if (temTexto(valor)) {
            predicates.add(cb.like(cb.lower(campo), "%" + valor.trim().toLowerCase() + "%"));
        }
    }

    private static boolean temTexto(String valor) {
        return valor != null && !valor.trim().isEmpty();
    }

    private static List<String> normalizarLista(List<String> valores) {
        if (valores == null) {
            return new ArrayList<>();
        }
        return valores.stream()
                .filter(ClienteSpecification::temTexto)
                .map(v -> v.trim().toUpperCase())
                .collect(Collectors.toList());
    }

    private static List<String> normalizarListaLower(List<String> valores) {
        if (valores == null) {
            return new ArrayList<>();
        }
        return valores.stream()
                .filter(ClienteSpecification::temTexto)
                .map(v -> v.trim().toLowerCase())
                .collect(Collectors.toList());
    }
}
