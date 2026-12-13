package com.example.demo.estoque.internal.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Documented
@Constraint(validatedBy = ProdutoValidator.class)
@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface ProdutoComIngredientesValido {

    String message() default "Informe pelo menos um ingrediente existente ou um novo ingrediente para o produto";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
