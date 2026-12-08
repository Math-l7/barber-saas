package com.matheus.barber_saas_api.business.dto;

import org.hibernate.validator.constraints.br.CNPJ;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class BusinessInputDTO {

    @NotBlank(message = "O nome da empresa é obrigatório.")
    @Size(max = 100, message = "O nome da empresa deve possuir no máximo 100 caracteres.")
    private String name;

    @NotBlank(message = "O CNPJ é obrigatório.")
    @CNPJ(message = "CNPJ inválido.")
    private String cnpj;

    @NotBlank(message = "O telefone é obrigatório.")
    @Pattern(regexp = "\\d{10,11}", message = "Telefone inválido.")
    private String phone;

    @NotBlank(message = "O endereço é obrigatório.")
    @Size(max = 255, message = "O endereço deve possuir no máximo 255 caracteres.")
    private String address;
}