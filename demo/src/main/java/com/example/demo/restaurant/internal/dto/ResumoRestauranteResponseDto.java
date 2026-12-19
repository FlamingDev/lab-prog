package com.example.demo.restaurant.internal.dto;

//import com.example.demo.common.StorageUrlResolver;
import com.example.demo.restaurant.internal.entity.RestauranteEntity;

import java.util.UUID;

public record ResumoRestauranteResponseDto(
        UUID id,
        String nome,
        String logoUrl,
        String bannerUrl,
        boolean aberto,
        Boolean ativo,
        boolean possuiHorario,
        boolean possuiCardapioComItem
) {
    public static ResumoRestauranteResponseDto fromEntity(
            RestauranteEntity entity,
            boolean aberto,
            boolean possuiCardapioComItem
    ) {
        boolean possuiHorario = entity.getHorariosFuncionamento() != null
                && !entity.getHorariosFuncionamento().isEmpty();

        return new ResumoRestauranteResponseDto(
                entity.getId(),
                entity.getNome(),
                entity.getLogoUrl(),
                entity.getBannerUrl(),
                aberto,
                entity.getAtivo(),
                possuiHorario,
                possuiCardapioComItem
        );
    }
}
