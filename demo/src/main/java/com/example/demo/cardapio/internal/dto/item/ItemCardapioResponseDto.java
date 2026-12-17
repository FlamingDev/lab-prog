package com.example.demo.cardapio.internal.dto.item;

import com.example.demo.cardapio.internal.entity.GrupoOpcaoEntity;
import com.example.demo.cardapio.internal.entity.ItemCardapioEntity;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

public record ItemCardapioResponseDto(
        UUID id,
        UUID produtoId,
        String nomeComercial,
        String descricao,
        String imagemUri,
        BigDecimal preco,
        Integer tempoPreparoMinutos,
        Boolean disponivel,
        Integer prioridadeExibicao,
        List<GrupoOpcaoResponseDto> gruposOpcoes
) {
    public static ItemCardapioResponseDto fromEntity(ItemCardapioEntity entity) {
        List<GrupoOpcaoResponseDto> gruposDto = entity.getGruposOpcao() != null
                ? entity.getGruposOpcao().stream()
                .map(GrupoOpcaoResponseDto::fromEntity)
                .toList()
                : List.of();

        return new ItemCardapioResponseDto(
                entity.getId(),
                entity.getProdutoId(),
                entity.getNomeComercial(),
                entity.getDescricao(),
                entity.getImagemUrl(),
                entity.getPreco(),
                entity.getTempoPreparo(),
                entity.getDisponivel(),
                entity.getPrioridadeExibicao(),
                gruposDto
        );
    }
}