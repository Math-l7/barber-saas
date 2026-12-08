package com.matheus.barber_saas_api.business.model;

import java.time.LocalTime;
import java.util.UUID;

import com.matheus.barber_saas_api.business.enums.DayOfWeek;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@NoArgsConstructor
@Getter
@Setter

@Table(uniqueConstraints = {
                @UniqueConstraint(columnNames = {
                                "business_id",
                                "day_of_week"
                })
})
public class BusinessWorkingHours {

        @Id
        @GeneratedValue(strategy = GenerationType.UUID)
        private UUID id;

        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "business_id", nullable = false)
        private Business business;

        @Enumerated(EnumType.STRING)
        @Column(nullable = false)
        private DayOfWeek dayOfWeek;

        @Column(nullable = false)
        private LocalTime startTime;

        @Column(nullable = false)
        private LocalTime endTime;

        @Column(nullable = false)
        private Boolean active;

        public BusinessWorkingHours(Business business, DayOfWeek dayOfWeek, LocalTime startTime, LocalTime endTime,
                        Boolean active) {
                this.business = business;
                this.dayOfWeek = dayOfWeek;
                this.startTime = startTime;
                this.endTime = endTime;
                this.active = active;
        }

}
