package com.matheus.barber_saas_api.financial.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.matheus.barber_saas_api.appointment.repository.AppointmentRepository;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ForbiddenException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.financial.dto.SummaryReturnDTO;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FinancialService {

    private final AppointmentRepository appointmentRepository;
    private final BusinessRepository businessRepository;

    public SummaryReturnDTO getSummaryTillToday(UUID businessId) {
        findActiveBusiness(businessId);

        BigDecimal totalPrice = appointmentRepository.findTotalPriceUntilToday(businessId);
        Long totalSize = appointmentRepository.findTotalAppointmentsTillToday(businessId);

        return new SummaryReturnDTO(totalPrice, totalSize);

    }

    public SummaryReturnDTO getSummaryBetweenDates(UUID businessId, LocalDateTime startDate, LocalDateTime endDate) {
        validatePeriod(startDate, endDate);
        findActiveBusiness(businessId);

        BigDecimal totalPrice = appointmentRepository.findTotalPriceBetweenDates(businessId, startDate, endDate);
        Long totalSize = appointmentRepository.findTotalAppointmentsBetweenDates(businessId, startDate, endDate);

        return new SummaryReturnDTO(totalPrice, totalSize);
    }

    public SummaryReturnDTO getSummaryBetweenDatesAndByStaff(UUID businessId, LocalDateTime startDate,
            LocalDateTime endDate, UUID staffId) {
        validatePeriod(startDate, endDate);
        findActiveBusiness(businessId);

        BigDecimal totalPrice = appointmentRepository.findTotalPriceBetweenDatesAndByStaff(businessId, startDate,
                endDate, staffId);
        Long totalSize = appointmentRepository.findTotalSizeBetweenDatesAndByStaff(businessId, startDate, endDate,
                staffId);

        return new SummaryReturnDTO(totalPrice, totalSize);
    }

    public SummaryReturnDTO getSummaryBetweenDatesAndByService(UUID businessId, LocalDateTime startDate,
            LocalDateTime endDate, UUID serviceId) {
        validatePeriod(startDate, endDate);
        findActiveBusiness(businessId);

        BigDecimal totalPrice = appointmentRepository.findTotalPriceBetweenDatesAndByService(businessId, startDate,
                endDate, serviceId);
        Long totalSize = appointmentRepository.findTotalSizeBetweenDatesAndByService(businessId, startDate, endDate,
                serviceId);

        return new SummaryReturnDTO(totalPrice, totalSize);
    }

    private Business findActiveBusiness(UUID businessId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            throw new ForbiddenException("Usuário não autenticado.");
        }

        if (user.getBusiness() == null || !user.getBusiness().getId().equals(businessId)) {
            throw new ForbiddenException("Você não possui acesso a este Business.");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business inativo.");
        }

        return business;
    }

    private void validatePeriod(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate == null || endDate == null) {
            throw new BusinessException("As datas inicial e final são obrigatórias.");
        }

        if (startDate.isAfter(endDate)) {
            throw new BusinessException("A data inicial não pode ser posterior à data final.");
        }
    }

}
