package com.example.demo.cardapio.internal.dto.item;

import com.example.demo.cardapio.internal.entity.GrupoOpcaoEntity;
import com.example.demo.cardapio.internal.entity.OpcaoItemEntity;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

public record GrupoOpcaoResponseDto(
        UUID id,
        String nome,
        Integer minimoEscolhas,
        Integer maximoEscolhas,
        List<OpcaoItemResponseDto> opcoes
) {
    public static GrupoOpcaoResponseDto fromEntity(GrupoOpcaoEntity entity) {
        List<OpcaoItemResponseDto> opcoesDto = entity.getOpcoesItem() != null
                ? entity.getOpcoesItem().stream()
                .sorted(Comparator.comparing(OpcaoItemEntity::getId, Comparator.nullsLast(Comparator.naturalOrder())))
                .map(OpcaoItemResponseDto::fromEntity)
                .toList()
                : List.of();

        return new GrupoOpcaoResponseDto(
                entity.getId(),
                entity.getNome(),
                entity.getMinimoEscolhas(),
                entity.getMaximoEscolhas(),
                opcoesDto
        );
    }
}
