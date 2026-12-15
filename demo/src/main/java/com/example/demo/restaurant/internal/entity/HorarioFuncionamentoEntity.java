package com.example.demo.restaurant.internal.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "horario_funcionamento")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HorarioFuncionamentoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurante_id", nullable = false)
    private RestauranteEntity restaurante;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, name = "dia_semana", length = 9)
    private DayOfWeek diaSemana;

    @Column(nullable = false, name = "hora_abertura")
    private LocalTime horaAbertura;

    @Column(nullable = false, name = "hora_fechamento")
    private LocalTime horaFechamento;

    public HorarioFuncionamentoEntity(RestauranteEntity restaurante, DayOfWeek diaSemana, LocalTime horaAbertura, LocalTime horaFechamento) {
        this.restaurante = restaurante;
        this.diaSemana = diaSemana;
        this.horaAbertura = horaAbertura;
        this.horaFechamento = horaFechamento;
    }
}