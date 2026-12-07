package com.erp.empresa.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.UfEnum;
import com.erp.comum.validation.CnpjValidator;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.dto.EmpresaFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public final class EmpresaSpecification {

    private EmpresaSpecification() {
    }

    public static Specification<Empresa> comFiltros(EmpresaFiltroForm filtro) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (filtro == null) {
                return cb.conjunction();
            }

            if (filtro.getId() != null) {
                predicates.add(cb.equal(root.get("id"), filtro.getId()));
            }

            if (temTexto(filtro.getCnpj())) {
                String cnpjLimpo = CnpjValidator.normalizar(filtro.getCnpj());
                if (!cnpjLimpo.isEmpty()) {
                    predicates.add(cb.like(cb.upper(root.get("cnpj")), "%" + cnpjLimpo + "%"));
                }
            }

            adicionarLike(predicates, cb, root.get("razaoSocial"), filtro.getRazaoSocial());
            adicionarLike(predicates, cb, root.get("nomeFantasia"), filtro.getNomeFantasia());
            adicionarLike(predicates, cb, root.get("inscricaoEstadual"), filtro.getInscricaoEstadual());

            if (temTexto(filtro.getCep())) {
                String cepLimpo = filtro.getCep().replaceAll("\\D", "");
                if (!cepLimpo.isEmpty()) {
                    predicates.add(cb.like(root.get("cep"), "%" + cepLimpo + "%"));
                }
            }

            adicionarLike(predicates, cb, root.get("logradouro"), filtro.getLogradouro());
            adicionarLike(predicates, cb, root.get("numero"), filtro.getNumero());
            adicionarLike(predicates, cb, root.get("complemento"), filtro.getComplemento());
            adicionarLike(predicates, cb, root.get("bairro"), filtro.getBairro());
            adicionarLike(predicates, cb, root.get("cidade"), filtro.getCidade());

            if (filtro.getCidades() != null && !filtro.getCidades().isEmpty()) {
                List<String> cidadesValidas = normalizarListaLower(filtro.getCidades());
                if (!cidadesValidas.isEmpty()) {
                    predicates.add(cb.lower(root.get("cidade")).in(cidadesValidas));
                }
            }

            if (filtro.getUfs() != null && !filtro.getUfs().isEmpty()) {
                List<UfEnum> ufsValidas = EnumPersistivelUtils.fromValores(UfEnum.class, filtro.getUfs());
                if (!ufsValidas.isEmpty()) {
                    predicates.add(root.get("uf").in(ufsValidas));
                }
            }

            List<SituacaoEmpresaEnum> situacoesFiltro = new ArrayList<>();
            if (filtro.getSituacoes() != null && !filtro.getSituacoes().isEmpty()) {
                situacoesFiltro.addAll(EnumPersistivelUtils.fromValores(SituacaoEmpresaEnum.class, filtro.getSituacoes()));
            } else if (temTexto(filtro.getSituacao()) && !"TODOS".equalsIgnoreCase(filtro.getSituacao().trim())) {
                SituacaoEmpresaEnum situacaoEnum = SituacaoEmpresaEnum.fromValor(filtro.getSituacao());
                if (situacaoEnum != null) {
                    situacoesFiltro.add(situacaoEnum);
                }
            }
            if (!situacoesFiltro.isEmpty()) {
                predicates.add(root.get("situacao").in(situacoesFiltro));
            }

            if (temTexto(filtro.getFiltro())) {
                String termo = filtro.getFiltro().trim().toLowerCase();
                String termoCnpj = CnpjValidator.normalizar(filtro.getFiltro());
                Predicate porRazao = cb.like(cb.lower(root.get("razaoSocial")), "%" + termo + "%");
                Predicate porFantasia = cb.like(cb.lower(root.get("nomeFantasia")), "%" + termo + "%");
                Predicate porCnpj = cb.like(cb.upper(root.get("cnpj")), "%" + termoCnpj + "%");
                predicates.add(cb.or(porRazao, porFantasia, porCnpj));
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
        return valores.stream()
                .filter(EmpresaSpecification::temTexto)
                .map(v -> v.trim().toLowerCase())
                .collect(Collectors.toList());
    }
}
