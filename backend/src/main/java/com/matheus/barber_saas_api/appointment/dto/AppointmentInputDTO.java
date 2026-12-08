package com.matheus.barber_saas_api.appointment.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AppointmentInputDTO {

    @NotBlank(message = "O nome é obrigatório.")
    @Size(max = 100, message = "O nome deve possuir no máximo 100 caracteres.")
    private String name;

    @NotBlank(message = "O telefone é obrigatório.")
    @Pattern(regexp = "\\d{10,11}", message = "Telefone inválido.")
    private String cellphone;

    @NotNull(message = "O funcionário é obrigatório.")
    private UUID staffId;

    @NotEmpty(message = "Selecione ao menos um serviço.")
    private List<UUID> services;

    @NotNull(message = "A data é obrigatória.")
    @Future(message = "O agendamento deve ser realizado em uma data futura.")
    private LocalDateTime date;
}