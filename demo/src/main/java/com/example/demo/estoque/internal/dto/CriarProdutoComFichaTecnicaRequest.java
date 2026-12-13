package com.example.demo.estoque.internal.dto;

import com.example.demo.estoque.internal.entity.IngredienteEntity;
import com.example.demo.estoque.internal.entity.ProdutoEntity;
import com.example.demo.estoque.internal.validation.ProdutoComIngredientesValido;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@ProdutoComIngredientesValido
public record CriarProdutoComFichaTecnicaRequest(

        @NotBlank(message = "O nome do produto é obrigatório")
        @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres")
        String nome,

        @Valid
        List<ItemIngredienteRequest> ingredientesExistentes,

        @Valid
        List<NovoIngredienteFichaRequest> novosIngredientes
) {
    public CriarProdutoComFichaTecnicaRequest {
        ingredientesExistentes = ingredientesExistentes != null ? ingredientesExistentes : List.of();
        novosIngredientes = novosIngredientes != null ? novosIngredientes : List.of();
    }

    public record NovoIngredienteFichaRequest(
            @NotNull(message = "Os dados do novo ingrediente são obrigatórios")
            @Valid
            CriarIngredienteRequest dadosIngrediente,

            @NotNull(message = "A quantidade do ingrediente na ficha técnica é obrigatória")
            @Positive(message = "A quantidade do ingrediente na ficha técnica deve ser maior que zero")
            BigDecimal quantidadeFicha
    ) {
    }

    public record ItemIngredienteRequest(
            @NotNull(message = "O id do ingrediente é obrigatório")
            UUID ingredienteId,

            @NotNull(message = "A quantidade do ingrediente na ficha técnica é obrigatória")
            @Positive(message = "A quantidade do ingrediente na ficha técnica deve ser maior que zero")
            BigDecimal quantidade
    ) {

        public static ItemIngredienteRequest from(IngredienteEntity ingrediente, BigDecimal quantidade){
            return new ItemIngredienteRequest(ingrediente.getId(), quantidade);
        }
    }

    public ProdutoEntity toEntity(UUID restauranteId) {
        return new ProdutoEntity(restauranteId, this.nome);
    }
}
