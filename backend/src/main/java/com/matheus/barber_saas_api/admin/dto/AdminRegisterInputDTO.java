package com.matheus.barber_saas_api.admin.dto;

import org.hibernate.validator.constraints.br.CNPJ;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AdminRegisterInputDTO {

    @NotBlank(message = "O nome da empresa é obrigatório.")
    @Size(max = 100, message = "O nome da empresa deve possuir no máximo 100 caracteres.")
    private String businessName;
    @NotBlank(message = "O CNPJ é obrigatório.")
    @CNPJ
    private String cnpj;
    @NotBlank(message = "O telefone é obrigatório.")
    @Pattern(regexp = "\\d{10,11}", message = "Telefone inválido.")
    private String businessPhone;
    private String address;
    @NotBlank(message = "O e-mail é obrigatório.")
    @Email(message = "E-mail inválido.")
    @Size(max = 255)
    private String email;
    @NotBlank(message = "A senha é obrigatória.")
    @Size(min = 6, max = 100, message = "A senha deve possuir entre 6 e 100 caracteres.")
    private String password;
}
