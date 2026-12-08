package com.matheus.barber_saas_api.business.model;

import java.util.List;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@NoArgsConstructor
@Getter
@Setter
public class Business {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String cnpj;

    @Column(nullable = false)
    private String phone;

    private String instagram;

    private String address;

    private boolean active = true;

    @OneToMany(mappedBy = "business")
    private List<BusinessWorkingHours> workingHours;

    public Business(String name, String cnpj, String phone) {
        this.name = name;
        this.cnpj = cnpj;
        this.phone = phone;
    }

}
