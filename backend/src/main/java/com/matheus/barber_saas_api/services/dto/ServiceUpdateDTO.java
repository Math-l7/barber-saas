package com.matheus.barber_saas_api.services.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ServiceUpdateDTO {

    @Size(
        min = 1,
        max = 100,
        message = "O nome do serviço deve possuir entre 1 e 100 caracteres."
    )
    private String name;

    @DecimalMin(
        value = "0.0",
        inclusive = false,
        message = "O preço deve ser maior que zero."
    )
    private BigDecimal price;

    @Positive(message = "A duração deve ser maior que zero.")
    private Integer durationMinutes;

    private Boolean active;
}