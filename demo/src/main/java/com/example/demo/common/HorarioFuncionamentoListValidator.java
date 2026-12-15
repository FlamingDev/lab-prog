package com.example.demo.common;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.List;

public class HorarioFuncionamentoListValidator
        implements ConstraintValidator<HorarioFuncionamentoValido, List<? extends IntervaloHorario>> {

    @Override
    public boolean isValid(List<? extends IntervaloHorario> horarios, ConstraintValidatorContext context) {
        return HorarioFuncionamentoValidator.validarLista(horarios);
    }
}
