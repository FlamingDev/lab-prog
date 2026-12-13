package com.example.demo.estoque.internal.validation;

import com.example.demo.estoque.internal.dto.CriarProdutoComFichaTecnicaRequest;
import com.example.demo.estoque.internal.dto.CriarProdutoComFichaTecnicaRequest;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.Objects;

public class ProdutoValidator implements ConstraintValidator<ProdutoComIngredientesValido, CriarProdutoComFichaTecnicaRequest> {

    @Override
    public boolean isValid(
            CriarProdutoComFichaTecnicaRequest request,
            ConstraintValidatorContext context
    ) {
        if (request == null) {
            return true;
        }

        boolean existentesTemNulo = request.ingredientesExistentes() != null
                && request.ingredientesExistentes().stream().anyMatch(Objects::isNull);
        boolean novosTemNulo = request.novosIngredientes() != null
                && request.novosIngredientes().stream().anyMatch(Objects::isNull);

        if (existentesTemNulo || novosTemNulo) {
            registrarViolacao(context, "A lista de ingredientes não pode conter itens nulos");
            return false;
        }

        boolean temExistentes = request.ingredientesExistentes() != null
                && !request.ingredientesExistentes().isEmpty();
        boolean temNovos = request.novosIngredientes() != null
                && !request.novosIngredientes().isEmpty();

        if (!temExistentes && !temNovos) {
            registrarViolacao(context, context.getDefaultConstraintMessageTemplate());
            return false;
        }

        return true;
    }

    private void registrarViolacao(ConstraintValidatorContext context, String mensagem) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(mensagem)
                .addPropertyNode("ingredientes")
                .addConstraintViolation();
    }
}
