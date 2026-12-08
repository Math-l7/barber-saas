package com.matheus.barber_saas_api.staff.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.matheus.barber_saas_api.staff.model.Staff;

public interface StaffRepository extends JpaRepository<Staff, UUID> {

    boolean existsByName(String name);

    List<Staff> findByBusinessId(UUID businessId);

    Optional<Staff> findByIdAndBusinessId(UUID staffId, UUID businessId);

    List<Staff> findByBusinessIdAndActiveTrue(UUID businessId);

    boolean existsByNameAndBusinessId(String name, UUID businessId);

}
