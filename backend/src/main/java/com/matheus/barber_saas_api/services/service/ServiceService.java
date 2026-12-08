package com.matheus.barber_saas_api.services.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import com.matheus.barber_saas_api.appointment.repository.AppointmentRepository;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.services.dto.ServiceInputDTO;
import com.matheus.barber_saas_api.services.dto.ServiceReturnDTO;
import com.matheus.barber_saas_api.services.dto.ServiceUpdateDTO;
import com.matheus.barber_saas_api.services.model.Service;
import com.matheus.barber_saas_api.services.repository.ServiceRepository;
import com.matheus.barber_saas_api.user.enums.UserStatus;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class ServiceService {

    private final ServiceRepository serviceRepository;
    private final BusinessRepository businessRepository;
    private final AppointmentRepository appointmentRepository;

    private ServiceReturnDTO toDTO(Service service) {
        return new ServiceReturnDTO(service.getId(), service.getName(), service.getPrice(),
                service.getDurationMinutes(), service.getActive());
    }

    public ServiceReturnDTO createService(ServiceInputDTO input, UUID businessId, User user) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (serviceRepository.existsByNameAndBusinessId(
                input.getName(),
                business.getId())) {

            throw new BusinessException("Serviço já registrado com esse nome.");
        }

        if (input.getDurationMinutes() <= 0) {
            throw new BusinessException("Tempo de duração inválido.");
        }

        if (input.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException("Preço inválido.");
        }

        Service service = new Service(
                input.getName(),
                input.getPrice(),
                input.getDurationMinutes(),
                business);

        service.setActive(true);
        serviceRepository.save(service);
        return toDTO(service);
    }

    public List<ServiceReturnDTO> getServicesByBusiness(UUID businessId, User user) {

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        return serviceRepository.findByBusiness(business)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    public List<ServiceReturnDTO> getServicesActivesByBusiness(UUID businessId, User user) {
        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        return serviceRepository.findByBusiness(business).stream().filter(s -> s.getActive().equals(true))
                .map(s -> toDTO(s)).toList();
    }

    public ServiceReturnDTO getServiceById(UUID id) {
        Service service = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service não encontrado."));
        return toDTO(service);
    }

    public ServiceReturnDTO updateService(ServiceUpdateDTO input, UUID businessId, User user, UUID serviceId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        Service service = serviceRepository.findByIdAndBusinessId(serviceId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Service não encontrado."));

        if (input.getDurationMinutes() != null
                && input.getDurationMinutes() <= 0) {
            throw new BusinessException(
                    "Tempo de duração inválido.");
        }

        if (input.getPrice() != null
                && input.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException(
                    "Preço inválido.");
        }

        if (input.getName() != null
                && !input.getName().equals(service.getName())
                && serviceRepository.existsByNameAndBusinessId(
                        input.getName(),
                        business.getId())) {

            throw new BusinessException(
                    "Já existe um serviço com esse nome.");
        }

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (input.getName() != null) {
            service.setName(input.getName());
        }

        if (input.getPrice() != null) {
            service.setPrice(input.getPrice());
        }

        if (input.getDurationMinutes() != null) {
            service.setDurationMinutes(input.getDurationMinutes());
        }

        if (input.getActive() != null) {
            service.setActive(input.getActive());
        }

        serviceRepository.save(service);
        return toDTO(service);

    }

    public void activateService(UUID serviceId, UUID businessId, User user) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        Service service = serviceRepository.findByIdAndBusinessId(serviceId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Service não encontrado."));



        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (service.getActive().equals(true)) {
            throw new BusinessException("Service já ativo.");
        }

        service.setActive(true);
        serviceRepository.save(service);
    }

    public void deactivateService(UUID serviceId, UUID businessId, User user) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        Service service = serviceRepository.findByIdAndBusinessId(serviceId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Service não encontrado."));

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (service.getActive().equals(false)) {
            throw new BusinessException("Service já desativado.");
        }

        service.setActive(false);
        serviceRepository.save(service);
    }

    public void deleteService(UUID serviceId, UUID businessId, User user) {

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (appointmentRepository.existsByBusinessIdAndServiceId(businessId, serviceId)) {
            throw new BusinessException("Não é possível deletar um serviço que possui agendamentos.");
        }

        Service service = serviceRepository.findByIdAndBusinessId(serviceId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Service não encontrado."));

        serviceRepository.delete(service);
    }

}
