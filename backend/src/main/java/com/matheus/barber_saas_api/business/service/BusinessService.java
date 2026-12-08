package com.matheus.barber_saas_api.business.service;

import java.util.UUID;

import org.springframework.stereotype.Service;

import com.matheus.barber_saas_api.business.dto.BusinessInputDTO;
import com.matheus.barber_saas_api.business.dto.BusinessReturnDTO;
import com.matheus.barber_saas_api.business.dto.BusinessUpdateInputDTO;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ForbiddenException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.user.enums.UserStatus;
import com.matheus.barber_saas_api.user.model.User;
import com.matheus.barber_saas_api.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final BusinessWorkingHoursService businessWorkingHoursService;
    private final UserRepository userRepository;

    private BusinessReturnDTO toDTO(Business business) {
        return new BusinessReturnDTO(business.getId(), business.getName(), business.getCnpj(), business.getPhone(),
                business.getInstagram(), business.getAddress(), business.isActive());
    }

    public Business createBusiness(BusinessInputDTO input) {
        if (businessRepository.existsByCnpj(input.getCnpj())) {
            throw new BusinessException("Business já cadastrado com esse cnpj.");
        }

        Business business = new Business(input.getName(), input.getCnpj(), input.getPhone());
        business.setAddress(input.getAddress());
        business.setActive(true);
        businessRepository.save(business);
        businessWorkingHoursService.launchBusinessWorkingHours(business);
        return business;
    }

    public BusinessReturnDTO getBusinessByIdAndUserId(UUID businessId, UUID userId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User não encontrado."));

        if (!user.getBusiness().getId().equals(business.getId())) {
            throw new ForbiddenException("Usuário não autorizado.");
        }

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new ForbiddenException("Usuário bloqueado");
        }

        if (!business.isActive()) {
            throw new ForbiddenException("Empresa desativada.");
        }

        return toDTO(business);
    }

    public BusinessReturnDTO updateBusiness(BusinessUpdateInputDTO input, UUID businessId, UUID userId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User não encontrado."));

        if (!user.getBusiness().getId().equals(business.getId())) {
            throw new ForbiddenException("Usuário não autorizado.");
        }

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new ForbiddenException("Usuário bloqueado");
        }

        if (!business.isActive()) {
            throw new ForbiddenException("Empresa desativada.");
        }

        if (input.getAddress() != null) {
            business.setAddress(input.getAddress());
        }
        if (input.getInstagram() != null) {
            business.setInstagram(input.getInstagram());
        }
        if (input.getName() != null) {
            business.setName(input.getName());
        }
        if (input.getPhone() != null) {
            business.setPhone(input.getPhone());
        }

        businessRepository.save(business);
        return toDTO(business);
    }

    // Operações administrativas.

    public BusinessReturnDTO getBusinessById(UUID id) {
        Business business = businessRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        return toDTO(business);
    }

    public void activateBusiness(UUID businessId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        business.setActive(true);
        businessRepository.save(business);
    }

    public void deactivateBusiness(UUID businessId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        business.setActive(false);
        businessRepository.save(business);
    }

}
