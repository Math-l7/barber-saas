package com.matheus.barber_saas_api.business.dto;

import java.time.LocalTime;
import java.util.UUID;

import com.matheus.barber_saas_api.business.enums.DayOfWeek;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class BusinessWorkingHoursReturnDTO {
    private UUID businessId;
    private DayOfWeek dayOfWeek;
    private LocalTime startTime;
    private LocalTime endTime;
    private Boolean active;
}
