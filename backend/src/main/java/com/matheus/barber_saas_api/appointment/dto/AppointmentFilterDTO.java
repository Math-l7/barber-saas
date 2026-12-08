package com.matheus.barber_saas_api.appointment.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AppointmentFilterDTO {

    @NotNull(message = "A data inicial é obrigatória.")
    private LocalDateTime startTime;

    @NotNull(message = "A data final é obrigatória.")
    private LocalDateTime endTime;
}