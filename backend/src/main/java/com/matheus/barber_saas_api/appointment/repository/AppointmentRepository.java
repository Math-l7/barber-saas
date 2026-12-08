package com.matheus.barber_saas_api.appointment.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;

import com.matheus.barber_saas_api.appointment.model.Appointment;

public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

        @Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END " +
                        "FROM Appointment a JOIN a.services s " +
                        "WHERE a.business.id = :businessId AND s.id = :serviceId")
        boolean existsByBusinessIdAndServiceId(UUID businessId, UUID serviceId);

        boolean existsByBusinessIdAndStaffId(
                        UUID businessId, UUID staffId);

        boolean existsByBusinessIdAndCustomerId(
                        UUID businessId, UUID customerId);

        Optional<Appointment> findByIdAndBusinessId(
                        UUID appointmentId,
                        UUID businessId);

        List<Appointment> findByBusinessId(
                        UUID businessId);

        List<Appointment> findByCustomerId(
                        UUID customerId);

        List<Appointment> findByStaffId(
                        UUID staffId);

        List<Appointment> findByStaffIdAndStartAtBetween(
                        UUID staffId,
                        LocalDateTime start,
                        LocalDateTime end);

        List<Appointment> findByBusinessIdAndStartAtBetween(
                        UUID businessId,
                        LocalDateTime start,
                        LocalDateTime end);

        @Query("""
                        SELECT DISTINCT a
                        FROM Appointment a
                        LEFT JOIN FETCH a.business
                        LEFT JOIN FETCH a.customer
                        LEFT JOIN FETCH a.staff
                        LEFT JOIN FETCH a.services
                        WHERE a.business.id = :businessId
                          AND a.startAt >= :startTime
                          AND a.endAt <= :endTime
                        """)
        List<Appointment> findAppointmentsByPeriod(
                        @Param("businessId") UUID businessId,
                        @Param("startTime") LocalDateTime startTime,
                        @Param("endTime") LocalDateTime endTime);

        List<Appointment> findByCustomerIdAndBusinessIdOrderByStartAtDesc(
                        UUID customerId,
                        UUID businessId);

        // Financeiro

        @Query("SELECT COALESCE(SUM(a.totalPrice), 0) FROM Appointment a " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt <= CURRENT_TIMESTAMP " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        BigDecimal findTotalPriceUntilToday(UUID businessId);

        @Query("SELECT COUNT(a) FROM Appointment a " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt <= CURRENT_TIMESTAMP " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        Long findTotalAppointmentsTillToday(UUID businessId);

        @Query("SELECT COALESCE(SUM(a.totalPrice), 0) FROM Appointment a " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt >= :startDate AND a.startAt <= :endDate " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        BigDecimal findTotalPriceBetweenDates(UUID businessId, LocalDateTime startDate, LocalDateTime endDate);

        @Query("SELECT COUNT(a) FROM Appointment a " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt >= :startDate AND a.startAt <= :endDate " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        Long findTotalAppointmentsBetweenDates(UUID businessId, LocalDateTime startDate, LocalDateTime endDate);

        @Query("SELECT COALESCE(SUM(a.totalPrice), 0) FROM Appointment a " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt >= :startDate AND a.startAt <= :endDate " +
                        "AND a.staff.id = :staffId " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        BigDecimal findTotalPriceBetweenDatesAndByStaff(UUID businessId, LocalDateTime startDate, LocalDateTime endDate,
                        UUID staffId);

        @Query("SELECT COUNT(a) FROM Appointment a " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt >= :startDate AND a.startAt <= :endDate " +
                        "AND a.staff.id = :staffId " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        Long findTotalSizeBetweenDatesAndByStaff(UUID businessId, LocalDateTime startDate, LocalDateTime endDate,
                        UUID staffId);

        @Query("SELECT COALESCE(SUM(a.totalPrice), 0) FROM Appointment a JOIN a.services s " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt >= :startDate AND a.startAt <= :endDate " +
                        "AND s.id = :serviceId " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        BigDecimal findTotalPriceBetweenDatesAndByService(UUID businessId, LocalDateTime startDate,
                        LocalDateTime endDate, UUID serviceId);

        @Query("SELECT COUNT(DISTINCT a.id) " +
                        "FROM Appointment a JOIN a.services s " +
                        "WHERE a.business.id = :businessId " +
                        "AND a.startAt >= :startDate AND a.startAt <= :endDate " +
                        "AND s.id = :serviceId " +
                        "AND a.status = com.matheus.barber_saas_api.appointment.enums.AppointmentStatus.CONCLUDED")
        Long findTotalSizeBetweenDatesAndByService(UUID businessId,
                        LocalDateTime startDate,
                        LocalDateTime endDate,
                        UUID serviceId);

}
