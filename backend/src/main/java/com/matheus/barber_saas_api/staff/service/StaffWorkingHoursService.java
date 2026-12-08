package com.matheus.barber_saas_api.staff.service;

import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.model.BusinessWorkingHours;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.business.repository.BusinessWorkingHoursRepository;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.staff.dto.StaffWorkingHoursReturnDTO;
import com.matheus.barber_saas_api.staff.dto.StaffWorkingHoursUpdateDTO;
import com.matheus.barber_saas_api.staff.model.Staff;
import com.matheus.barber_saas_api.staff.model.StaffWorkingHours;
import com.matheus.barber_saas_api.staff.repository.StaffRepository;
import com.matheus.barber_saas_api.staff.repository.StaffWorkingHoursRepository;
import com.matheus.barber_saas_api.user.enums.UserStatus;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StaffWorkingHoursService {

        private final StaffWorkingHoursRepository staffWorkingHoursRepository;
        private final BusinessWorkingHoursRepository businessWorkingHoursRepository;
        private final BusinessRepository businessRepository;
        private final StaffRepository staffRepository;

        private StaffWorkingHoursReturnDTO toDTO(StaffWorkingHours workingHours) {
                return new StaffWorkingHoursReturnDTO(
                                workingHours.getStaff().getId(),
                                workingHours.getDayOfWeek(),
                                workingHours.getStartTime(),
                                workingHours.getEndTime(),
                                workingHours.getActive());
        }

        public void launchStaffWorkingHours(Staff staff) {

                List<BusinessWorkingHours> businessHours = businessWorkingHoursRepository.findByBusinessId(
                                staff.getBusiness().getId());

                if (businessHours.size() != 7) {
                        throw new BusinessException(
                                        "Business possui horários inconsistentes.");
                }

                List<StaffWorkingHours> staffHours = businessHours.stream()
                                .map(businessHour -> new StaffWorkingHours(
                                                staff,
                                                businessHour.getDayOfWeek(),
                                                businessHour.getStartTime(),
                                                businessHour.getEndTime(),
                                                businessHour.getActive()))
                                .toList();

                staffWorkingHoursRepository.saveAll(staffHours);
        }

        public StaffWorkingHoursReturnDTO updateStaffWorkingHours(
                        StaffWorkingHoursUpdateDTO input,
                        UUID businessId,
                        User user, UUID staffId) {

                Business business = businessRepository
                                .findById(businessId)
                                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

                if (user.getStatus() == UserStatus.DISABLED) {
                        throw new BusinessException("Usuário desativado.");
                }

                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                Staff staff = staffRepository
                                .findByIdAndBusinessId(staffId, business.getId())
                                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

                if (!staff.isActive()) {
                        throw new BusinessException("Staff desativado.");
                }

                StaffWorkingHours staffWorkingHours = staffWorkingHoursRepository
                                .findByStaffIdAndDayOfWeek(staff.getId(), input.getDayOfWeek())
                                .orElseThrow(() -> new ResourceNotFoundException("Horário não encontrado."));

                BusinessWorkingHours businessWorkingHours = businessWorkingHoursRepository
                                .findByBusinessIdAndDayOfWeek(
                                                business.getId(),
                                                input.getDayOfWeek())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Horário do business não encontrado."));

                LocalTime startTime = input.getStartTime() != null
                                ? input.getStartTime()
                                : staffWorkingHours.getStartTime();

                LocalTime endTime = input.getEndTime() != null
                                ? input.getEndTime()
                                : staffWorkingHours.getEndTime();

                if (!startTime.isBefore(endTime)) {
                        throw new BusinessException(
                                        "O horário inicial deve anteceder o horário final.");
                }

                if (startTime.isBefore(businessWorkingHours.getStartTime())) {
                        throw new BusinessException(
                                        "Funcionário não pode iniciar antes da abertura do business.");
                }

                if (endTime.isAfter(businessWorkingHours.getEndTime())) {
                        throw new BusinessException(
                                        "Funcionário não pode encerrar após o fechamento do business.");
                }

                if (input.getStartTime() != null) {
                        staffWorkingHours.setStartTime(input.getStartTime());
                }

                if (input.getEndTime() != null) {
                        staffWorkingHours.setEndTime(input.getEndTime());
                }

                if (input.getActive() != null) {
                        staffWorkingHours.setActive(input.getActive());
                }

                staffWorkingHoursRepository.save(staffWorkingHours);

                return toDTO(staffWorkingHours);
        }

        public List<StaffWorkingHoursReturnDTO> getStaffWorkingHoursById(
                        UUID businessId,
                        UUID staffId,
                        User user) {

                Business business = businessRepository
                                .findById(businessId)
                                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

                if (user.getStatus() == UserStatus.DISABLED) {
                        throw new BusinessException("Usuário desativado.");
                }

                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                staffRepository
                                .findByIdAndBusinessId(staffId, business.getId())
                                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

                return staffWorkingHoursRepository
                                .findByStaffId(staffId)
                                .stream()
                                .map(s -> toDTO(s)).toList();
        }

        public List<StaffWorkingHours> getStaffWorkingHoursByIdInterm(
                        UUID businessId,
                        UUID staffId,
                        User user) {

                Business business = businessRepository
                                .findById(businessId)
                                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

                if (user.getStatus() == UserStatus.DISABLED) {
                        throw new BusinessException("Usuário desativado.");
                }

                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                staffRepository
                                .findByIdAndBusinessId(staffId, business.getId())
                                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

                return staffWorkingHoursRepository
                                .findByStaffId(staffId);

        }
}