package com.matheus.barber_saas_api.staff.dto;

import java.time.LocalTime;

import com.matheus.barber_saas_api.business.enums.DayOfWeek;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class StaffWorkingHoursUpdateDTO {

    @NotNull(message = "O dia da semana é obrigatório.")
    private DayOfWeek dayOfWeek;

    @NotNull(message = "O horário inicial é obrigatório.")
    private LocalTime startTime;

    @NotNull(message = "O horário final é obrigatório.")
    private LocalTime endTime;

    @NotNull(message = "O status é obrigatório.")
    private Boolean active;
}