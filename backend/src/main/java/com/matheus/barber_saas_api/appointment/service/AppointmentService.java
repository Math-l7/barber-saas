package com.matheus.barber_saas_api.appointment.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

import com.matheus.barber_saas_api.appointment.dto.AppointmentAvailableSlotsInputDTO;
import com.matheus.barber_saas_api.appointment.dto.AppointmentFilterDTO;
import com.matheus.barber_saas_api.appointment.dto.AppointmentInputDTO;
import com.matheus.barber_saas_api.appointment.dto.AppointmentReturnDTO;
import com.matheus.barber_saas_api.appointment.dto.AvailableTimeDTO;
import com.matheus.barber_saas_api.appointment.enums.AppointmentStatus;
import com.matheus.barber_saas_api.appointment.model.Appointment;
import com.matheus.barber_saas_api.appointment.repository.AppointmentRepository;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.customer.dto.CustomerInputDTO;
import com.matheus.barber_saas_api.customer.dto.CustomerReturnDTO;
import com.matheus.barber_saas_api.customer.model.Customer;
import com.matheus.barber_saas_api.customer.repository.CustomerRepository;
import com.matheus.barber_saas_api.customer.service.CustomerService;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.services.model.Service;
import com.matheus.barber_saas_api.services.repository.ServiceRepository;
import com.matheus.barber_saas_api.staff.model.Staff;
import com.matheus.barber_saas_api.staff.model.StaffWorkingHours;
import com.matheus.barber_saas_api.staff.repository.StaffRepository;
import com.matheus.barber_saas_api.staff.repository.StaffWorkingHoursRepository;
import com.matheus.barber_saas_api.user.enums.UserStatus;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

@org.springframework.stereotype.Service
@RequiredArgsConstructor 
public class AppointmentService {

        private final AppointmentRepository appointmentRepository;
        private final CustomerRepository customerRepository;
        private final StaffRepository staffRepository;
        private final ServiceRepository serviceRepository;
        private final StaffWorkingHoursRepository staffWorkingHoursRepository;
        private final CustomerService customerService;
        private final BusinessRepository businessRepository;

        private AppointmentReturnDTO toDTO(Appointment appointment) {

                List<String> services = appointment.getServices().stream().map(s -> s.getName()).toList();

                return new AppointmentReturnDTO(appointment.getId(), appointment.getBusiness().getId(),
                                appointment.getCustomer().getId(), appointment.getCustomer().getName(),
                                appointment.getCustomer().getCellphone(), appointment.getStaff().getId(),
                                appointment.getStaff().getName(), services, appointment.getStartAt(),
                                appointment.getEndAt(), appointment.getTotalPrice(), appointment.getStatus());
        }

        public List<AvailableTimeDTO> getAvailableSlots(
                        UUID businessId,
                        AppointmentAvailableSlotsInputDTO input) {

                Staff staff = staffRepository
                                .findByIdAndBusinessId(input.getStaffId(), businessId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Staff não encontrado."));

                List<Service> services = serviceRepository.findAllByIdInAndBusinessIdAndActiveTrue(
                                input.getServiceIds(),
                                businessId);

                if (services.size() != input.getServiceIds().size()) {
                        throw new BusinessException("Um ou mais serviços são inválidos.");
                }

                if (services.isEmpty()) {
                        throw new BusinessException("Nenhum serviço encontrado.");
                }

                int totalDurationMinutes = services.stream()
                                .mapToInt(s -> s.getDurationMinutes())
                                .sum();

                com.matheus.barber_saas_api.business.enums.DayOfWeek dayOfWeek = com.matheus.barber_saas_api.business.enums.DayOfWeek
                                .valueOf(
                                                input.getDate().getDayOfWeek().name());

                StaffWorkingHours workingHours = staffWorkingHoursRepository
                                .findByStaffIdAndDayOfWeek(staff.getId(), dayOfWeek)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Horário de trabalho não encontrado."));

                if (!workingHours.getActive()) {
                        return List.of();
                }

                LocalDateTime workStart = LocalDateTime.of(
                                input.getDate(),
                                workingHours.getStartTime());

                LocalDateTime workEnd = LocalDateTime.of(
                                input.getDate(),
                                workingHours.getEndTime());

                List<Appointment> appointments = appointmentRepository.findByStaffIdAndStartAtBetween(
                                input.getStaffId(),
                                workStart,
                                workEnd);

                List<AvailableTimeDTO> availableSlots = new ArrayList<>();

                LocalDateTime current = workStart;

                while (!current.plusMinutes(totalDurationMinutes).isAfter(workEnd)) {

                        LocalDateTime slotStart = current;
                        LocalDateTime slotEnd = slotStart.plusMinutes(totalDurationMinutes);

                        boolean occupied = appointments.stream()
                                        .anyMatch(appointment -> slotStart.isBefore(appointment.getEndAt())
                                                        && slotEnd.isAfter(appointment.getStartAt()));

                        if (!occupied) {
                                availableSlots.add(new AvailableTimeDTO(slotStart, slotEnd));
                        }

                        current = current.plusMinutes(15);
                }

                return availableSlots;
        }

        public AppointmentReturnDTO createAppointment(AppointmentInputDTO input, UUID businessId) {

                Business business = businessRepository.findById(businessId)
                                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));
                Customer customer;

                Optional<Customer> maybeCustomer = customerRepository
                                .findByCellphoneAndBusinessId(input.getCellphone(), business.getId());

                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                if (maybeCustomer.isPresent()) {
                        customer = maybeCustomer.get();
                } else {
                        CustomerReturnDTO dto = customerService.createCustomer(
                                        new CustomerInputDTO(input.getCellphone(), input.getName()),
                                        business.getId());

                        customer = customerRepository.findById(dto.getId())
                                        .orElseThrow(() -> new ResourceNotFoundException("Customer não encontrado."));
                }

                Staff staff = staffRepository
                                .findByIdAndBusinessId(input.getStaffId(), business.getId())
                                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

                if (!staff.isActive()) {
                        throw new BusinessException("Staff desativado.");
                }

                List<Service> services = serviceRepository.findAllByIdInAndBusinessIdAndActiveTrue(
                                input.getServices(),
                                business.getId());

                if (services.size() != input.getServices().size()) {
                        throw new BusinessException("Um ou mais serviços são inválidos.");
                }

                if (services.isEmpty()) {
                        throw new BusinessException("Nenhum serviço encontrado.");
                }

                int totalDuration = services.stream()
                                .mapToInt(Service::getDurationMinutes)
                                .sum();

                LocalDateTime startAt = input.getDate();

                if (startAt.isBefore(LocalDateTime.now())) {
                        throw new BusinessException(
                                        "Não é possível agendar no passado.");
                }

                LocalDateTime endAt = startAt.plusMinutes(totalDuration);

                List<AvailableTimeDTO> availableSlots = getAvailableSlots(
                                business.getId(),
                                new AppointmentAvailableSlotsInputDTO(staff.getId(), startAt.toLocalDate(),
                                                input.getServices()));

                boolean available = availableSlots.stream()
                                .anyMatch(slot -> slot.getStartTime().equals(startAt)
                                                && slot.getEndTime().equals(endAt));

                if (!available) {
                        throw new BusinessException("Horário indisponível.");
                }

                BigDecimal totalPrice = services.stream()
                                .map(Service::getPrice)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                Appointment appointment = new Appointment(
                                business,
                                staff,
                                services,
                                startAt,
                                endAt,
                                totalPrice,
                                customer,
                                AppointmentStatus.SCHEDULED);

                try {
                        appointmentRepository.save(appointment);
                } catch (DataIntegrityViolationException ex) {
                        throw new BusinessException(
                                        "Este horário acabou de ser reservado por outro cliente.");
                }

                customer.setLastVisit(LocalDateTime.now());
                customerRepository.save(customer);

                return toDTO(appointment);
        }

        public List<AppointmentReturnDTO> getAppointments(Business business, User user) {
                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                if (user.getStatus().equals(UserStatus.DISABLED)) {
                        throw new BusinessException("User desativado.");
                }

                return appointmentRepository.findByBusinessId(business.getId()).stream().map(a -> toDTO(a)).toList();
        }

        public AppointmentReturnDTO getAppointmentById(UUID id, Business business, User user) {
                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                if (user.getStatus().equals(UserStatus.DISABLED)) {
                        throw new BusinessException("User desativado.");
                }

                Appointment appointment = appointmentRepository.findByIdAndBusinessId(id, business.getId())
                                .orElseThrow(() -> new ResourceNotFoundException("Appointment não encontrado."));
                return toDTO(appointment);
        }

        public AppointmentReturnDTO cancelAppointment(UUID businessId, UUID appointmentId, User user) {

                if (!businessId.equals(businessId)) {
                        throw new BusinessException("Business desativado.");
                }

                if (user.getStatus().equals(UserStatus.DISABLED)) {
                        throw new BusinessException("User desativado.");
                }

                Appointment appointment = appointmentRepository.findByIdAndBusinessId(appointmentId, businessId)
                                .orElseThrow(() -> new ResourceNotFoundException("Appointment não encontrado."));

                if (!appointment.getBusiness().getId().equals(businessId)) {
                        throw new BusinessException("Não pertence ao Business.");
                }

                if (appointment.getStatus() == AppointmentStatus.CONCLUDED) {
                        throw new BusinessException(
                                        "Appointment já concluído.");
                }

                appointment.setStatus(AppointmentStatus.CANCELLED);
                appointmentRepository.save(appointment);
                return toDTO(appointment);
        }

        public AppointmentReturnDTO concludeAppointment(UUID businessId, UUID appointmentId, User user) {

                if (!businessId.equals(businessId)) {
                        throw new BusinessException("Business desativado.");
                }

                if (user.getStatus().equals(UserStatus.DISABLED)) {
                        throw new BusinessException("User desativado.");
                }

                Appointment appointment = appointmentRepository.findByIdAndBusinessId(appointmentId, businessId)
                                .orElseThrow(() -> new ResourceNotFoundException("Appointment não encontrado."));

                if (!appointment.getBusiness().getId().equals(businessId)) {
                        throw new BusinessException("Não pertence ao Business.");
                }

                if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
                        throw new BusinessException(
                                        "Appointment cancelado.");
                }

                appointment.setStatus(AppointmentStatus.CONCLUDED);
                appointmentRepository.save(appointment);
                return toDTO(appointment);
        }

        public List<AppointmentReturnDTO> getAppointmentsByStaff(UUID staffId, Business business, User user) {

                if (user.getStatus().equals(UserStatus.DISABLED)) {
                        throw new BusinessException("User desativado.");
                }

                if (!business.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                Staff staff = staffRepository.findByIdAndBusinessId(staffId, business.getId())
                                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

                return appointmentRepository.findByStaffId(staff.getId()).stream().map(a -> toDTO(a)).toList();
        }

        @Transactional(readOnly = true)
        public List<AppointmentReturnDTO> getAppointmentsByPeriod(AppointmentFilterDTO filter, Business business,
                        User user) {

                if (user.getStatus().equals(UserStatus.DISABLED)) {
                        throw new BusinessException("User desativado.");
                }

                Business managedBusiness = businessRepository.findById(business.getId())
                                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

                if (!managedBusiness.isActive()) {
                        throw new BusinessException("Business desativado.");
                }

                return appointmentRepository
                                .findAppointmentsByPeriod(managedBusiness.getId(),
                                                filter.getStartTime(), filter.getEndTime())
                                .stream().map(a -> toDTO(a)).toList();
        }

}
