package com.matheus.barber_saas_api.business.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.matheus.barber_saas_api.business.enums.DayOfWeek;
import com.matheus.barber_saas_api.business.model.BusinessWorkingHours;

public interface BusinessWorkingHoursRepository extends JpaRepository<BusinessWorkingHours, UUID> {

    List<BusinessWorkingHours> findByBusinessId(UUID businessId);

    Optional<BusinessWorkingHours> findByBusinessIdAndDayOfWeek(
            UUID businessId,
            DayOfWeek dayOfWeek);

}
