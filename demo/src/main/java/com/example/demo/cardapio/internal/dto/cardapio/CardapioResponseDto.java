package com.example.demo.cardapio.internal.dto.cardapio;

import com.example.demo.cardapio.internal.dto.categoria.CategoriaCardapioResponseDto;
import com.example.demo.cardapio.internal.entity.CardapioEntity;
import com.example.demo.common.HorarioFuncionamentoResponseDto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record CardapioResponseDto(
        UUID id,
        UUID restauranteId,
        String nome,
        String descricao,
        String bannerUri,
        Boolean ativo,
        OffsetDateTime dataCriacao,
        List<HorarioFuncionamentoResponseDto> horariosFuncionamento,
        List<CategoriaCardapioResponseDto> categorias
) {
    public static CardapioResponseDto fromEntity(CardapioEntity entity) {
        List<HorarioFuncionamentoResponseDto> horariosDto = entity.getHorariosFuncionamento() != null
                ? entity.getHorariosFuncionamento().stream()
                .map(h -> new HorarioFuncionamentoResponseDto(
                        h.getDiaSemana(),
                        h.getHoraAbertura(),
                        h.getHoraFechamento()
                ))
                .toList()
                : List.of();

        List<CategoriaCardapioResponseDto> categoriasDto = entity.getCategorias() != null
                ? entity.getCategorias().stream()
                .map(CategoriaCardapioResponseDto::fromEntity)
                .toList()
                : List.of();

        return new CardapioResponseDto(
                entity.getId(),
                entity.getRestauranteId(),
                entity.getNome(),
                entity.getDescricao(),
                entity.getBannerUri(),
                entity.getAtivo(),
                entity.getDataCriacao(),
                horariosDto,
                categoriasDto
        );
    }

    public static List<CardapioResponseDto> fromEntities(List<CardapioEntity> entities) {
        if (entities == null || entities.isEmpty()) {
            return List.of();
        }
        return entities.stream()
                .map(CardapioResponseDto::fromEntity)
                .toList();
    }
}