package com.erp.cliente.repository;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.ClienteEndereco;
import com.erp.cliente.domain.enums.SituacaoClienteEnum;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.dto.ClienteFiltroForm;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.UfEnum;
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
                List<TipoPessoaEnum> tipos = EnumPersistivelUtils.fromValores(TipoPessoaEnum.class, filtro.getTiposPessoa());
                if (!tipos.isEmpty()) {
                    predicates.add(root.get("tipoPessoa").in(tipos));
                }
            }

            if (temTexto(filtro.getDocumento())) {
                String docLimpo = CnpjValidator.normalizar(filtro.getDocumento());
                if (!docLimpo.isEmpty()) {
                    predicates.add(cb.like(cb.upper(root.get("documento")), "%" + docLimpo + "%"));
                }
            }

            adicionarLike(predicates, cb, root.get("nomeRazaoSocial"), filtro.getNomeRazaoSocial());
            if (temTexto(filtro.getNome())) {
                String patternNome = "%" + filtro.getNome().trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("nomeRazaoSocial")), patternNome),
                        cb.and(
                                cb.isNotNull(root.get("nomeFantasia")),
                                cb.like(cb.lower(root.get("nomeFantasia")), patternNome)
                        )
                ));
            }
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

            List<SituacaoClienteEnum> situacoesFiltro = new ArrayList<>();
            if (filtro.getSituacoes() != null && !filtro.getSituacoes().isEmpty()) {
                situacoesFiltro.addAll(EnumPersistivelUtils.fromValores(SituacaoClienteEnum.class, filtro.getSituacoes()));
            } else if (temTexto(filtro.getSituacao()) && !"TODOS".equalsIgnoreCase(filtro.getSituacao().trim())) {
                SituacaoClienteEnum situacaoEnum = SituacaoClienteEnum.fromValor(filtro.getSituacao());
                if (situacaoEnum != null) {
                    situacoesFiltro.add(situacaoEnum);
                }
            }
            if (!situacoesFiltro.isEmpty()) {
                predicates.add(root.get("situacao").in(situacoesFiltro));
            }

            boolean filtrarPorCidade = temTexto(filtro.getCidade());
            List<String> cidadesValidas = normalizarListaLower(filtro.getCidades());
            List<UfEnum> ufsValidas = EnumPersistivelUtils.fromValores(UfEnum.class, filtro.getUfs());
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
                    predicates.add(enderecoJoin.get("uf").in(ufsValidas));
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
