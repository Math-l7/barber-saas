package com.matheus.barber_saas_api.customer.model;

import java.time.LocalDateTime;
import java.util.UUID;

import com.matheus.barber_saas_api.business.model.Business;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(uniqueConstraints = {
        @UniqueConstraint(name = "uk_customer_business_cellphone", columnNames = { "business_id", "cellphone" })
}) // Impede telefones duplicados para clientes da mesma empresa.
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String cellphone;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(nullable = false)
    private Business business;

    private LocalDateTime lastVisit;

    public Customer(String cellphone, String name, Business business) {
        this.cellphone = cellphone;
        this.name = name;
        this.business = business;
    }

}
