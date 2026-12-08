package com.matheus.barber_saas_api.appointment.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import com.matheus.barber_saas_api.appointment.enums.AppointmentStatus;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.customer.model.Customer;
import com.matheus.barber_saas_api.services.model.Service;
import com.matheus.barber_saas_api.staff.model.Staff;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(indexes = {
        @Index(name = "idx_appointment_staff_start", columnList = "staff_id, start_at"),
        @Index(name = "idx_appointment_business_start", columnList = "business_id, start_at")
}) // Índices para consultas de agendamentos por profissional ou empresa e horário.
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private Business business;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id", nullable = false)
    private Staff staff;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "appointment_services", joinColumns = @JoinColumn(name = "appointment_id"), inverseJoinColumns = @JoinColumn(name = "service_id"))
    private List<Service> services;

    @Column(nullable = false)
    private LocalDateTime startAt;

    @Column(nullable = false)
    private LocalDateTime endAt;

    @Column(nullable = false)
    private BigDecimal totalPrice;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private AppointmentStatus status;

    public Appointment(Business business, Staff staff, List<Service> services, LocalDateTime startAt,
            LocalDateTime endAt,
            BigDecimal totalPrice, Customer customer, AppointmentStatus status) {
        this.business = business;
        this.staff = staff;
        this.services = services;
        this.startAt = startAt;
        this.endAt = endAt;
        this.totalPrice = totalPrice;
        this.customer = customer;
        this.status = status;
    }

}
