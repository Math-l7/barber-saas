package com.matheus.barber_saas_api.customer.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.matheus.barber_saas_api.appointment.repository.AppointmentRepository;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.customer.dto.CustomerInputDTO;
import com.matheus.barber_saas_api.customer.dto.CustomerReturnDTO;
import com.matheus.barber_saas_api.customer.dto.CustomerUpdateDTO;
import com.matheus.barber_saas_api.customer.model.Customer;
import com.matheus.barber_saas_api.customer.repository.CustomerRepository;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.user.enums.UserStatus;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final BusinessRepository businessRepository;
    private final AppointmentRepository appointmentRepository;

    private CustomerReturnDTO toDTO(Customer customer) {
        return new CustomerReturnDTO(customer.getId(), customer.getCellphone(), customer.getName(),
                customer.getLastVisit());
    }

    public CustomerReturnDTO createCustomer(CustomerInputDTO input, UUID businessId) {
        Optional<Customer> maybeCustomer = customerRepository.findByCellphoneAndBusinessId(input.getCellphone(),
                businessId);
        Customer customer;
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (maybeCustomer.isEmpty()) {
            customer = new Customer(input.getCellphone(), input.getName(), business);
            customer.setLastVisit(LocalDateTime.now());
            customerRepository.save(customer);
        } else {
            customer = maybeCustomer.get();
            customer.setLastVisit(LocalDateTime.now());
            customerRepository.save(customer);
        }

        return toDTO(customer);
    }

    public CustomerReturnDTO updateCustomer(UUID customerId, CustomerUpdateDTO input, UUID businessId, User user) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        Customer customer = customerRepository.findByIdAndBusinessId(customerId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer não encontrado."));

        if (input.getCellphone() != null) {
            customer.setCellphone(input.getCellphone());
        }

        if (input.getName() != null) {
            customer.setName(input.getName());
        }

        customerRepository.save(customer);
        return toDTO(customer);
    }

    public List<CustomerReturnDTO> findByBusinessId(UUID businessId, User user) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        return customerRepository.findByBusinessId(business.getId()).stream().map(c -> toDTO(c)).toList();

    }

    public CustomerReturnDTO findById(UUID customerId, UUID businessId, User user) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        Customer customer = customerRepository.findByIdAndBusinessId(customerId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer não encontrado."));
        return toDTO(customer);
    }

    public void deleteCustomer(UUID customerId, UUID businessId, User user) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (user.getStatus().equals(UserStatus.DISABLED)) {
            throw new BusinessException("User desativado.");
        }

        if (appointmentRepository.existsByBusinessIdAndCustomerId(business.getId(), customerId)) {
            throw new BusinessException("Não é possível deletar um customer que possui agendamentos.");
        }

        Customer customer = customerRepository.findByIdAndBusinessId(customerId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer não encontrado."));
        customerRepository.delete(customer);
    }

}
