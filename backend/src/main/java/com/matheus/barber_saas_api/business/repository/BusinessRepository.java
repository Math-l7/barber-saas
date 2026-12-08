package com.matheus.barber_saas_api.business.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.matheus.barber_saas_api.business.model.Business;

public interface BusinessRepository extends JpaRepository<Business, UUID> {
    boolean existsByCnpj(String cnpj);

    Optional<Business> findByName(String name);

    
}
