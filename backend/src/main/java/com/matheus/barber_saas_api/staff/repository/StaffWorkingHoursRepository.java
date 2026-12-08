package com.matheus.barber_saas_api.staff.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.matheus.barber_saas_api.business.enums.DayOfWeek;
import com.matheus.barber_saas_api.staff.model.StaffWorkingHours;

public interface StaffWorkingHoursRepository extends JpaRepository<StaffWorkingHours, UUID> {

    Optional<StaffWorkingHours> findByStaffIdAndDayOfWeek(
            UUID staffId,
            DayOfWeek dayOfWeek);

    List<StaffWorkingHours> findByStaffId(UUID staffId);

    
}
