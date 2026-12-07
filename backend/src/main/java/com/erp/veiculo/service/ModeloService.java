package com.erp.veiculo.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.veiculo.domain.Modelo;
import com.erp.veiculo.repository.ModeloRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ModeloService {

    private final ModeloRepository modeloRepository;

    @Transactional(readOnly = true)
    public List<OpcaoSelectDto> listarModelos(Long marcaId, List<Long> marcaIds) {
        List<Modelo> modelos;
        boolean semMarca = marcaId == null && (marcaIds == null || marcaIds.isEmpty());

        if (semMarca) {
            modelos = modeloRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO);
        } else if (marcaId != null) {
            modelos = modeloRepository.findByMarcaIdAndSituacaoOrderByNomeAsc(marcaId, SituacaoRegistroEnum.ATIVO);
        } else {
            modelos = modeloRepository.findByMarcaIdInAndSituacaoOrderByNomeAsc(marcaIds, SituacaoRegistroEnum.ATIVO);
        }

        return modelos.stream()
                .map(modelo -> {
                    String descricao = modelo.getNome();
                    if (semMarca && modelo.getMarca() != null) {
                        descricao = modelo.getNome() + " (" + modelo.getMarca().getNome() + ")";
                    }
                    String codigoMarca = null;
                    if (modelo.getMarca() != null) {
                        codigoMarca = String.valueOf(modelo.getMarca().getId());
                    }
                    return OpcaoSelectDto.builder()
                            .id(modelo.getId().intValue())
                            .codigo(codigoMarca)
                            .valor(String.valueOf(modelo.getId()))
                            .descricao(descricao)
                            .build();
                })
                .collect(Collectors.toList());
    }
}
