package com.erp.comum.service;

import com.erp.comum.domain.enums.UfEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UfService {

    public List<OpcaoSelectDto> listarUfs() {
        return Arrays.stream(UfEnum.values())
                .map(u -> new OpcaoSelectDto(u.name(), u.name() + " - " + u.getDescricao()))
                .collect(Collectors.toList());
    }
}
