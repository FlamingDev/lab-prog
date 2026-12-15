package com.example.demo.common;

import java.util.List;

/**
 * Contrato para DTOs que carregam uma lista de intervalos de horário validável no nível de classe.
 */
public interface PossuiHorariosFuncionamento {
    List<? extends IntervaloHorario> horarios();
}
