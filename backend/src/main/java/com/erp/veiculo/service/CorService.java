package com.erp.veiculo.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.veiculo.repository.CorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CorService {

    private final CorRepository corRepository;

    @Transactional(readOnly = true)
    public List<OpcaoSelectDto> listarCores() {
        return corRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO)
                .stream()
                .map(cor -> OpcaoSelectDto.builder()
                        .id(cor.getId().intValue())
                        .codigo(String.valueOf(cor.getId()))
                        .valor(String.valueOf(cor.getId()))
                        .descricao(cor.getNome())
                        .build())
                .collect(Collectors.toList());
    }
}
