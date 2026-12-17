package com.example.demo.cardapio.internal.repository;

import com.example.demo.cardapio.internal.entity.ItemCardapioEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ItemCardapioRepository extends JpaRepository<ItemCardapioEntity, UUID> {
    boolean existsByProdutoId(UUID produtoId);
}
