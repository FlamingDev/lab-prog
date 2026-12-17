package com.example.demo.cardapio.internal.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "opcao_item")
@Data
public class OpcaoItemEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "grupo_opcao_id", nullable = false)
    private GrupoOpcaoEntity grupoOpcao;

    @Column(nullable = false, length = 100)
    String nome;

    @Column(name = "prioridade_exibicao", nullable = false)
    private Integer prioridadeExibicao = 0;

    @Column(name = "preco_adicional", nullable = false, precision = 10, scale = 2)
    private BigDecimal precoAdicional;

    @Column(name = "quantidade_maxima", nullable = false)
    private Integer quantidadeMaxima;

    @Column(nullable = false)
    Boolean disponivel;
}
