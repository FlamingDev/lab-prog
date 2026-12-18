package com.example.demo.cardapio.internal.dto.item;

import com.example.demo.cardapio.internal.entity.ItemCardapioEntity;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.UUID;

public record CriarItemCardapioRequest(
        @NotNull(message = "O produto é obrigatório")
        UUID produtoId,

        @NotBlank(message = "O nome comercial é obrigatório")
        @Size(max = 120, message = "O nome comercial deve ter no máximo 120 caracteres")
        String nomeComercial,

        @NotBlank(message = "A descrição é obrigatória")
        String descricao,

        @NotNull(message = "O preço é obrigatório")
        @DecimalMin(value = "0.00", inclusive = true, message = "O preço não pode ser negativo")
        @Digits(integer = 8, fraction = 2, message = "O preço deve ter no máximo 8 dígitos inteiros e 2 decimais")
        BigDecimal preco,

        @NotNull(message = "O tempo de preparo é obrigatório")
        @Min(value = 0, message = "O tempo de preparo não pode ser negativo")
        Integer tempoPreparoMinutos,

        Boolean disponivel
) {
    public static ItemCardapioEntity toEntity(CriarItemCardapioRequest request) {
        ItemCardapioEntity item = new ItemCardapioEntity();
        item.setProdutoId(request.produtoId());
        item.setNomeComercial(request.nomeComercial().trim());
        item.setDescricao(request.descricao().trim());
        item.setPreco(request.preco());
        item.setTempoPreparo(request.tempoPreparoMinutos());
        item.setDisponivel(request.disponivel() != null ? request.disponivel() : true);
        return item;
    }
}
