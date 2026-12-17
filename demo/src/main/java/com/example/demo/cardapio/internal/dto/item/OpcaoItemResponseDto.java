package com.example.demo.cardapio.internal.dto.item;

import com.example.demo.cardapio.internal.entity.OpcaoItemEntity;

import java.math.BigDecimal;
import java.util.UUID;

public record OpcaoItemResponseDto(
        UUID id,
        String nome,
        BigDecimal precoAdicional,
        Integer quantidadeMaxima,
        Boolean disponivel
) {
    public static OpcaoItemResponseDto fromEntity(OpcaoItemEntity entity) {
        return new OpcaoItemResponseDto(
                entity.getId(),
                entity.getNome(),
                entity.getPrecoAdicional(),
                entity.getQuantidadeMaxima(),
                entity.getDisponivel()
        );
    }
}
