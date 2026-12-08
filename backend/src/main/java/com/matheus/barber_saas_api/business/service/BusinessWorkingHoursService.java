package com.matheus.barber_saas_api.business.service;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import com.matheus.barber_saas_api.business.dto.BusinessWorkingHoursReturnDTO;
import com.matheus.barber_saas_api.business.dto.BusinessWorkingHoursUpdateDTO;
import com.matheus.barber_saas_api.business.enums.DayOfWeek;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.model.BusinessWorkingHours;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.business.repository.BusinessWorkingHoursRepository;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.user.model.User;
import com.matheus.barber_saas_api.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BusinessWorkingHoursService {

        private final BusinessWorkingHoursRepository businessWorkingHoursRepository;
        private final BusinessRepository businessRepository;
        private final UserRepository userRepository;

        private BusinessWorkingHoursReturnDTO toDTO(BusinessWorkingHours workingHours) {
                return new BusinessWorkingHoursReturnDTO(workingHours.getBusiness().getId(),
                                workingHours.getDayOfWeek(),
                                workingHours.getStartTime(), workingHours.getEndTime(), workingHours.getActive());
        }

        public void launchBusinessWorkingHours(Business business) {
                List<BusinessWorkingHours> list = new ArrayList<>();
                list.add(new BusinessWorkingHours(business, DayOfWeek.MONDAY, LocalTime.of(7, 0), LocalTime.of(22, 0),
                                false));
                list.add(new BusinessWorkingHours(business, DayOfWeek.TUESDAY, LocalTime.of(7, 0),
                                LocalTime.of(22, 0), false));
                list.add(new BusinessWorkingHours(business, DayOfWeek.WEDNESDAY, LocalTime.of(7, 0),
                                LocalTime.of(22, 0), false));
                list.add(new BusinessWorkingHours(business, DayOfWeek.THURSDAY, LocalTime.of(7, 0),
                                LocalTime.of(22, 0), false));
                list.add(new BusinessWorkingHours(business, DayOfWeek.FRIDAY, LocalTime.of(7, 0), LocalTime.of(22, 0),
                                false));
                list.add(new BusinessWorkingHours(business, DayOfWeek.SATURDAY, LocalTime.of(7, 0),
                                LocalTime.of(22, 0), false));
                list.add(new BusinessWorkingHours(business, DayOfWeek.SUNDAY, LocalTime.of(7, 0), LocalTime.of(22, 0),
                                false));
                businessWorkingHoursRepository.saveAll(list);
        }

        public List<BusinessWorkingHoursReturnDTO> getMyBusinessWorkingHours(UUID businessId, UUID userId) {

                User user = userRepository.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User não identificado."));

                Business business = businessRepository.findById(businessId)
                                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                List<BusinessWorkingHours> list = businessWorkingHoursRepository.findByBusinessId(business.getId());

                return list.stream().map(w -> toDTO(w)).toList();
        }

        public BusinessWorkingHoursReturnDTO updateBusinessWorkingHours(
                        BusinessWorkingHoursUpdateDTO input,
                        UUID businessId) {

                BusinessWorkingHours workingHours = businessWorkingHoursRepository
                                .findByBusinessIdAndDayOfWeek(businessId, input.getDayOfWeek())
                                .orElseThrow(() -> new ResourceNotFoundException("Horário não encontrado."));

                LocalTime startTime = input.getStartTime() != null
                                ? input.getStartTime()
                                : workingHours.getStartTime();

                LocalTime endTime = input.getEndTime() != null
                                ? input.getEndTime()
                                : workingHours.getEndTime();

                if (!startTime.isBefore(endTime)) {
                        throw new BusinessException(
                                        "O horário de abertura deve anteceder o horário de encerramento.");
                }

                if (input.getStartTime() != null) {
                        workingHours.setStartTime(input.getStartTime());
                }

                if (input.getEndTime() != null) {
                        workingHours.setEndTime(input.getEndTime());
                }

                if (input.getActive() != null) {
                        workingHours.setActive(input.getActive());
                }

                businessWorkingHoursRepository.save(workingHours);

                return toDTO(workingHours);
        }

}
