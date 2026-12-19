package com.example.demo.cardapio.internal.repository;

import com.example.demo.cardapio.internal.entity.ItemCardapioEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ItemCardapioRepository extends JpaRepository<ItemCardapioEntity, UUID> {
    boolean existsByProdutoId(UUID produtoId);

    Optional<ItemCardapioEntity> findByIdAndCardapioCategoriaId(UUID id, UUID cardapioCategoriaId);

    @Query("""
            SELECT COUNT(i) > 0
            FROM ItemCardapioEntity i
            WHERE i.cardapioCategoria.cardapio.restauranteId = :restauranteId
            """)
    boolean existeItemCadastradoNoRestaurante(@Param("restauranteId") UUID restauranteId);
}
