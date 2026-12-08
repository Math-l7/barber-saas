package com.matheus.barber_saas_api.financial.controller;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.matheus.barber_saas_api.financial.dto.SummaryReturnDTO;
import com.matheus.barber_saas_api.financial.service.FinancialService;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/financial")
@RequiredArgsConstructor
public class FinancialController {

    private final FinancialService financialService;

    @GetMapping("/today")
    public SummaryReturnDTO getSummaryTillToday(@AuthenticationPrincipal User user) {
        return financialService.getSummaryTillToday(user.getBusiness().getId());
    }

    @GetMapping("/period")
    public SummaryReturnDTO getSummaryBetweenDates(
            @RequestParam LocalDateTime startDate,
            @RequestParam LocalDateTime endDate,
            @AuthenticationPrincipal User user) {
        return financialService.getSummaryBetweenDates(
                user.getBusiness().getId(),
                startDate,
                endDate);
    }

    @GetMapping("/staff/{staffId}")
    public SummaryReturnDTO getSummaryBetweenDatesAndByStaff(
            @PathVariable UUID staffId,
            @RequestParam LocalDateTime startDate,
            @RequestParam LocalDateTime endDate,
            @AuthenticationPrincipal User user) {
        return financialService.getSummaryBetweenDatesAndByStaff(
                user.getBusiness().getId(),
                startDate,
                endDate,
                staffId);
    }

    @GetMapping("/service/{serviceId}")
    public SummaryReturnDTO getSummaryBetweenDatesAndByService(
            @PathVariable UUID serviceId,
            @RequestParam LocalDateTime startDate,
            @RequestParam LocalDateTime endDate,
            @AuthenticationPrincipal User user) {
        return financialService.getSummaryBetweenDatesAndByService(
                user.getBusiness().getId(),
                startDate,
                endDate,
                serviceId);
    }

}
