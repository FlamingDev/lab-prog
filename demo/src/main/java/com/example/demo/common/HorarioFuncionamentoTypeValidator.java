package com.example.demo.common;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class HorarioFuncionamentoTypeValidator
        implements ConstraintValidator<HorarioFuncionamentoValido, PossuiHorariosFuncionamento> {

    @Override
    public boolean isValid(PossuiHorariosFuncionamento target, ConstraintValidatorContext context) {
        if (target == null) {
            return true;
        }
        return HorarioFuncionamentoValidator.validarLista(target.horarios());
    }
}
