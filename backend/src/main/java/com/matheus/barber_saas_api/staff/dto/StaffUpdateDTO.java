package com.matheus.barber_saas_api.staff.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class StaffUpdateDTO {

    @Size(min = 1, max = 100, message = "O nome deve possuir entre 1 e 100 caracteres.")
    private String name;

    @Pattern(regexp = "\\d{10,11}", message = "Telefone inválido.")
    private String phone;

    private Boolean active;
}