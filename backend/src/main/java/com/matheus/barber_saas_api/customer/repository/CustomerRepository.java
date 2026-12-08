package com.matheus.barber_saas_api.customer.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.matheus.barber_saas_api.customer.model.Customer;

public interface CustomerRepository extends JpaRepository<Customer, UUID> {

    Optional<Customer> findByCellphoneAndBusinessId(
            String cellphone,
            UUID businessId);

    List<Customer> findByBusinessId(UUID businessId);

    Optional<Customer> findByIdAndBusinessId(UUID id, UUID businessId);

    boolean existsByCellphone(String cellphone);

}
