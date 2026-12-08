package com.matheus.barber_saas_api.services.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.matheus.barber_saas_api.services.model.Service;
import com.matheus.barber_saas_api.business.model.Business;

public interface ServiceRepository extends JpaRepository<Service, UUID> {

    boolean existsByNameAndBusinessId(String name, UUID businessId);

    List<Service> findByBusiness(Business business);

    Optional<Service> findByIdAndBusinessId(UUID serviceId, UUID businessId);

    List<Service> findAllByIdInAndBusinessIdAndActiveTrue(
            List<UUID> ids,
            UUID businessId);

}
