package com.example.demo.estoque;

import com.example.demo.estoque.internal.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class EstoqueApi {
    private final ProdutoRepository produtoRepository;

    public boolean produtoPertenceAoRestaurante(UUID produtoId, UUID restauranteId){
        return produtoRepository.existsByIdAndRestauranteId(produtoId, restauranteId);
    }
}
