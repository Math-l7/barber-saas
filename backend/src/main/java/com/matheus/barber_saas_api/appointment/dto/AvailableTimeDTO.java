package com.matheus.barber_saas_api.appointment.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AvailableTimeDTO {
    private LocalDateTime startTime;
    private LocalDateTime endTime;
}
