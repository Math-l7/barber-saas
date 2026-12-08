package com.matheus.barber_saas_api.business.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class BusinessUpdateInputDTO {

    @Size(max = 100, message = "O nome da empresa deve possuir no máximo 100 caracteres.")
    private String name;

    @Pattern(regexp = "\\d{10,11}", message = "Telefone inválido.")
    private String phone;

    @Size(max = 100, message = "O Instagram deve possuir no máximo 100 caracteres.")
    private String instagram;

    @Size(max = 255, message = "O endereço deve possuir no máximo 255 caracteres.")
    private String address;
}