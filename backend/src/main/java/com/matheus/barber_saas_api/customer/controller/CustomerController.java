package com.matheus.barber_saas_api.customer.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.matheus.barber_saas_api.customer.dto.CustomerInputDTO;
import com.matheus.barber_saas_api.customer.dto.CustomerReturnDTO;
import com.matheus.barber_saas_api.customer.dto.CustomerUpdateDTO;
import com.matheus.barber_saas_api.customer.service.CustomerService;
import com.matheus.barber_saas_api.user.model.User;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;


@RestController
@RequestMapping("/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping("/{businessId}")
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerReturnDTO createCustomer(@RequestBody @Valid CustomerInputDTO input, @PathVariable UUID businessId) {
        return customerService.createCustomer(input, businessId);
    }

    @GetMapping("/business")
    @ResponseStatus(HttpStatus.OK)
    public List<CustomerReturnDTO> findByBusinessId(@AuthenticationPrincipal User user) {
        return customerService.findByBusinessId(user.getBusiness().getId(), user);
    }

    @GetMapping("/{customerId}")
    @ResponseStatus(HttpStatus.OK)
    public CustomerReturnDTO findById(@PathVariable UUID customerId, @AuthenticationPrincipal User user) {
        return customerService.findById(customerId, user.getBusiness().getId(), user);
    }

    

    @PutMapping("/{customerId}")
    @ResponseStatus(HttpStatus.OK)
    public CustomerReturnDTO updateCustomer(@PathVariable UUID customerId, @RequestBody CustomerUpdateDTO input, @AuthenticationPrincipal User user) {
        return customerService.updateCustomer(customerId, input, user.getBusiness().getId(), user);
    }

    @DeleteMapping("/{customerId}")
    @ResponseStatus (HttpStatus.NO_CONTENT)
    public void deleteCustomer(@PathVariable UUID customerId, @AuthenticationPrincipal User user) {
        customerService.deleteCustomer(customerId, user.getBusiness().getId(), user);
    }

}
