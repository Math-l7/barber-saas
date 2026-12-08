package com.matheus.barber_saas_api.appointment.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AppointmentAvailableSlotsInputDTO {

    @NotNull(message = "O funcionário é obrigatório.")
    private UUID staffId;

    @NotNull(message = "A data é obrigatória.")
    @FutureOrPresent(message = "A data deve ser hoje ou uma data futura.")
    private LocalDate date;

    @NotEmpty(message = "Selecione ao menos um serviço.")
    private List<UUID> serviceIds;
}