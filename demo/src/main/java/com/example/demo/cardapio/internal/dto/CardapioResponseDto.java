package com.example.demo.cardapio.internal.dto;

import com.example.demo.cardapio.internal.entity.CardapioCategoriaEntity;
import com.example.demo.cardapio.internal.entity.CardapioEntity;
import com.example.demo.common.HorarioFuncionamentoResponseDto;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * DTO de resposta voltado para o GERENCIAMENTO pelo administrador do restaurante.
 * Inclui todos os cardápios, seus horários de funcionamento e categorias vinculadas (ativas e inativas).
 */
public record CardapioResponseDto(
        UUID id,
        UUID restauranteId,
        String nome,
        String descricao,
        String bannerUri,
        Boolean ativo,
        OffsetDateTime dataCriacao,
        List<HorarioFuncionamentoResponseDto> horariosFuncionamento,
        List<CategoriaGerenciamentoDto> categorias
) {
    public record CategoriaGerenciamentoDto(
            UUID id,
            UUID categoriaId,
            String nome,
            String descricao,
            Boolean ativo,
            Integer prioridadeExibicao,
            OffsetDateTime dataCriacao
    ) {
        public static CategoriaGerenciamentoDto fromEntity(CardapioCategoriaEntity entity) {
            return new CategoriaGerenciamentoDto(
                    entity.getId(),
                    entity.getCategoria().getId(),
                    entity.getCategoria().getNome(),
                    entity.getCategoria().getDescricao(),
                    entity.getAtivo(),
                    entity.getPrioridadeExibicao(),
                    entity.getCategoria().getDataCriacao()
            );
        }
    }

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

        List<CategoriaGerenciamentoDto> categoriasDto = entity.getCategorias() != null
                ? entity.getCategorias().stream()
                        .map(CategoriaGerenciamentoDto::fromEntity)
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
}
