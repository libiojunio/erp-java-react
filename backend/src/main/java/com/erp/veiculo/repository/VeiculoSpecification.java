package com.erp.veiculo.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.veiculo.domain.Veiculo;
import com.erp.veiculo.domain.VeiculoCliente;
import com.erp.veiculo.domain.enums.SituacaoVeiculoEnum;
import com.erp.veiculo.domain.enums.TipoPlacaEnum;
import com.erp.veiculo.dto.VeiculoFiltroForm;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class VeiculoSpecification {

    private VeiculoSpecification() {
    }

    public static Specification<Veiculo> comFiltros(Long empresaId, VeiculoFiltroForm filtro) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("empresaId"), empresaId));

            if (filtro == null) {
                return cb.and(predicates.toArray(new Predicate[0]));
            }

            if (temTexto(filtro.getTermo())) {
                String termoLimpo = filtro.getTermo().trim().toLowerCase();
                String pattern = "%" + termoLimpo + "%";
                String patternPlaca = "%" + filtro.getTermo().replaceAll("[^A-Za-z0-9]", "").toUpperCase() + "%";
                Join<Veiculo, ?> marcaJoin = root.join("marca", JoinType.LEFT);
                Join<Veiculo, ?> modeloJoin = root.join("modelo", JoinType.LEFT);
                Join<Veiculo, ?> corJoin = root.join("cor", JoinType.LEFT);

                predicates.add(cb.or(
                        cb.like(root.get("placa"), patternPlaca),
                        cb.like(root.get("placaAnterior"), patternPlaca),
                        cb.like(cb.lower(marcaJoin.get("nome")), pattern),
                        cb.like(cb.lower(modeloJoin.get("nome")), pattern),
                        cb.like(cb.lower(corJoin.get("nome")), pattern)
                ));
            }

            if (filtro.getId() != null) {
                predicates.add(cb.equal(root.get("id"), filtro.getId()));
            }

            if (temTexto(filtro.getPlaca())) {
                String placaLimpa = filtro.getPlaca().replaceAll("[^A-Za-z0-9]", "").toUpperCase();
                if (!placaLimpa.isEmpty()) {
                    predicates.add(cb.like(root.get("placa"), "%" + placaLimpa + "%"));
                }
            }

            if (temTexto(filtro.getPlacaAnterior())) {
                String placaAntLimpa = filtro.getPlacaAnterior().replaceAll("[^A-Za-z0-9]", "").toUpperCase();
                if (!placaAntLimpa.isEmpty()) {
                    predicates.add(cb.like(root.get("placaAnterior"), "%" + placaAntLimpa + "%"));
                }
            }

            List<TipoPlacaEnum> tiposEnum = EnumPersistivelUtils.fromValores(TipoPlacaEnum.class, filtro.getTipos());
            if (!tiposEnum.isEmpty()) {
                predicates.add(root.get("tipo").in(tiposEnum));
            }

            if (filtro.getMarcaIds() != null && !filtro.getMarcaIds().isEmpty()) {
                predicates.add(root.get("marca").get("id").in(filtro.getMarcaIds()));
            }

            if (filtro.getModeloIds() != null && !filtro.getModeloIds().isEmpty()) {
                predicates.add(root.get("modelo").get("id").in(filtro.getModeloIds()));
            }

            if (filtro.getAnosFabricacao() != null && !filtro.getAnosFabricacao().isEmpty()) {
                predicates.add(root.get("anoFabricacao").in(filtro.getAnosFabricacao()));
            }

            if (filtro.getCorIds() != null && !filtro.getCorIds().isEmpty()) {
                predicates.add(root.get("cor").get("id").in(filtro.getCorIds()));
            }

            List<SituacaoVeiculoEnum> situacoesEnum = EnumPersistivelUtils.fromValores(SituacaoVeiculoEnum.class, filtro.getSituacoes());
            if (!situacoesEnum.isEmpty()) {
                predicates.add(root.get("situacao").in(situacoesEnum));
            }

            if (filtro.getClienteId() != null) {
                Join<Veiculo, VeiculoCliente> joinClientes = root.join("clientes", JoinType.INNER);
                predicates.add(cb.equal(joinClientes.get("cliente").get("id"), filtro.getClienteId()));
                query.distinct(true);
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static boolean temTexto(String valor) {
        return valor != null && !valor.trim().isEmpty();
    }
}
