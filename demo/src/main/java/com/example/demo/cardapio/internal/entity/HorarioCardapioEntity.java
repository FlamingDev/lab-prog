package com.example.demo.cardapio.internal.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "horario_cardapio")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HorarioCardapioEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "cardapio_id", nullable = false)
    private CardapioEntity cardapio;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, name = "dia_semana", length = 9)
    private DayOfWeek diaSemana;

    @Column(nullable = false, name = "hora_abertura")
    private LocalTime horaAbertura;

    @Column(nullable = false, name = "hora_fechamento")
    private LocalTime horaFechamento;

    public HorarioCardapioEntity(
            CardapioEntity cardapio,
            DayOfWeek diaSemana,
            LocalTime horaAbertura,
            LocalTime horaFechamento
    ) {
        this.cardapio = Objects.requireNonNull(cardapio, "Cardápio é obrigatório.");
        this.diaSemana = Objects.requireNonNull(diaSemana, "Dia da semana é obrigatório.");
        this.horaAbertura = Objects.requireNonNull(horaAbertura, "Hora de abertura é obrigatória.");
        this.horaFechamento = Objects.requireNonNull(horaFechamento, "Hora de fechamento é obrigatória.");
    }
}
