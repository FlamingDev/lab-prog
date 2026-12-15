package com.example.demo.common;

import java.time.DayOfWeek;
import java.time.LocalTime;

/**
 * Contrato comum para qualquer faixa de horário semanal (ex: horário do restaurante ou horário do cardápio).
 * Permite reutilizar a validação de intervalos e sobreposições entre módulos sem acoplamento de entidades.
 */
public interface IntervaloHorario {
    DayOfWeek diaSemana();
    LocalTime horaAbertura();
    LocalTime horaFechamento();
}
