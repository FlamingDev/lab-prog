package com.example.demo.cardapio.internal.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(
        name = "cardapio",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_cardapio_restaurante_nome", columnNames = {"restaurante_id", "nome"})
        }
)
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CardapioEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "banner_uri", length = 500)
    private String bannerUri;

    @Column(name = "data_criacao", nullable = false, updatable = false)
    private OffsetDateTime dataCriacao = OffsetDateTime.now();

    @Column(name = "restaurante_id", nullable = false)
    private UUID restauranteId;

    @OneToMany(mappedBy = "cardapio", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("prioridadeExibicao DESC")
    private List<CardapioCategoriaEntity> categorias = new ArrayList<>();

    @OneToMany(mappedBy = "cardapio", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<HorarioCardapioEntity> horariosFuncionamento = new ArrayList<>();

    public CardapioEntity(UUID restauranteId, String nome, String descricao, String bannerUri, Boolean ativo) {
        this.restauranteId = restauranteId;
        this.nome = nome;
        this.descricao = descricao;
        this.bannerUri = bannerUri;
        this.ativo = ativo != null ? ativo : true;
    }

    public CardapioEntity(UUID restauranteId, String nome, String descricao, Boolean ativo) {
        this(restauranteId, nome, descricao, null, ativo);
    }

    public CardapioEntity(UUID restauranteId, String nome, String descricao) {
        this(restauranteId, nome, descricao, null, true);
    }

    public void adicionarCategoria(CardapioCategoriaEntity cardapioCategoria) {
        cardapioCategoria.setCardapio(this);
        this.categorias.add(cardapioCategoria);
    }

    public void definirCategorias(List<CardapioCategoriaEntity> novasCategorias) {
        this.categorias.clear();
        if (novasCategorias != null) {
            novasCategorias.forEach(this::adicionarCategoria);
        }
    }

    public void removerCategoria(CardapioCategoriaEntity cardapioCategoria) {
        this.categorias.remove(cardapioCategoria);
    }

    public void atualizarHorarios(List<HorarioCardapioEntity> novosHorarios) {
        this.horariosFuncionamento.clear();
        if (novosHorarios != null) {
            this.horariosFuncionamento.addAll(novosHorarios);
        }
    }

    public void ativar() {
        this.ativo = true;
    }

    public void desativar() {
        this.ativo = false;
    }
}
