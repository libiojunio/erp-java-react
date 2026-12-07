package com.erp.veiculo.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.veiculo.repository.MarcaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MarcaService {

    private final MarcaRepository marcaRepository;

    @Transactional(readOnly = true)
    public List<OpcaoSelectDto> listarMarcas() {
        return marcaRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
                .stream()
                .map(marca -> OpcaoSelectDto.builder()
                        .id(marca.getId().intValue())
                        .codigo(String.valueOf(marca.getId()))
                        .valor(String.valueOf(marca.getId()))
                        .descricao(marca.getNome())
                        .build())
                .collect(Collectors.toList());
    }
}
