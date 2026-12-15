package com.example.demo.common;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Valida uma coleção de {@link IntervaloHorario} garantindo que:
 * 1. Nenhum item ou campo obrigatório seja nulo;
 * 2. Em cada faixa, horaAbertura seja estritamente anterior a horaFechamento;
 * 3. Não existam faixas sobrepostas no mesmo dia da semana.
 *
 * Pode ser aplicada tanto em um campo/parâmetro {@code List<? extends IntervaloHorario>}
 * quanto no nível de classe em tipos que implementem {@link PossuiHorariosFuncionamento}.
 */
@Documented
@Constraint(validatedBy = {
        HorarioFuncionamentoListValidator.class,
        HorarioFuncionamentoTypeValidator.class
})
@Target({ElementType.TYPE, ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface HorarioFuncionamentoValido {

    String message() default "Horários de funcionamento inválidos";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
