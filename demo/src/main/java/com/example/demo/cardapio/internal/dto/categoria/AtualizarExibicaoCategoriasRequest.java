package com.example.demo.cardapio.internal.dto.categoria;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.util.List;
import java.util.UUID;

public record AtualizarExibicaoCategoriasRequest(

        @NotEmpty(message = "Informe pelo menos uma categoria")
        @Valid
        List<CategoriaPrioridadeRequest> categorias

) {

    public record CategoriaPrioridadeRequest(

            @NotNull(message = "O ID da categoria é obrigatório")
            UUID categoriaCardapioId,

            @NotNull(message = "A prioridade de exibição é obrigatória")
            @PositiveOrZero(message = "A prioridade de exibição não pode ser negativa")
            Integer prioridadeExibicao

    ) {
    }
}
