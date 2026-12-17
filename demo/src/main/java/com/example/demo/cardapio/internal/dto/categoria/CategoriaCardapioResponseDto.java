package com.example.demo.cardapio.internal.dto.categoria;

import com.example.demo.cardapio.internal.dto.item.ItemCardapioResponseDto;
import com.example.demo.cardapio.internal.entity.CardapioCategoriaEntity;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record CategoriaCardapioResponseDto(
        UUID id,
        UUID categoriaId,
        String nome,
        String descricao,
        Boolean ativo,
        Integer prioridadeExibicao,
        OffsetDateTime dataCriacao,
        List<ItemCardapioResponseDto> itens
) {
    public static CategoriaCardapioResponseDto fromEntity(CardapioCategoriaEntity entity) {
        List<ItemCardapioResponseDto> itensDto = entity.getItensCardapio() != null
                ? entity.getItensCardapio().stream()
                .map(ItemCardapioResponseDto::fromEntity)
                .toList()
                : List.of();

        return new CategoriaCardapioResponseDto(
                entity.getId(),
                entity.getCategoria().getId(),
                entity.getCategoria().getNome(),
                entity.getCategoria().getDescricao(),
                entity.getAtivo(),
                entity.getPrioridadeExibicao(),
                entity.getCategoria().getDataCriacao(),
                itensDto
        );
    }
}