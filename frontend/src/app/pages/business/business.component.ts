import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { BusinessService } from '../../core/services/business.service';
import { BusinessWorkingHoursService } from '../../core/services/business-working-hours.service';
import {
  BusinessReturnDTO,
  BusinessUpdateInputDTO,
  BusinessWorkingDay,
  BusinessWorkingHour,
  BusinessWorkingHoursReturnDTO,
  BusinessWorkingHoursUpdateDTO
} from '../../interfaces/business/business.models';
import { ButtonComponent } from '../../shared/button/button.component';
import { IconComponent } from '../../shared/icons/icon/icon.component';
import { SpinnerComponent } from '../../shared/spinner/spinner.component';

@Component({
  selector: 'app-business',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, IconComponent, SpinnerComponent],
  templateUrl: './business.component.html',
  styleUrls: ['./business.component.scss']
})
export class BusinessComponent implements OnInit {
  business: BusinessReturnDTO | null = null;
  businessForm: BusinessUpdateInputDTO = {
    name: '',
    phone: '',
    instagram: '',
    address: ''
  };
  workingHours: BusinessWorkingHour[] = [];

  isBusinessLoading = true;
  isBusinessSaving = false;
  businessLoadError = '';
  businessSaveError = '';
  businessSaved = false;

  isHoursLoading = true;
  isHoursSaving = false;
  hoursLoadError = '';
  hoursSaveError = '';
  hoursSaved = false;
  hasMissingWorkingDays = false;
  hoursValidationError = '';

  readonly days: Array<{ key: BusinessWorkingDay; label: string; shortLabel: string }> = [
    { key: 'MONDAY', label: 'Segunda-feira', shortLabel: 'SEG' },
    { key: 'TUESDAY', label: 'Terça-feira', shortLabel: 'TER' },
    { key: 'WEDNESDAY', label: 'Quarta-feira', shortLabel: 'QUA' },
    { key: 'THURSDAY', label: 'Quinta-feira', shortLabel: 'QUI' },
    { key: 'FRIDAY', label: 'Sexta-feira', shortLabel: 'SEX' },
    { key: 'SATURDAY', label: 'Sábado', shortLabel: 'SÁB' },
    { key: 'SUNDAY', label: 'Domingo', shortLabel: 'DOM' }
  ];

  constructor(
    private businessService: BusinessService,
    private businessWorkingHoursService: BusinessWorkingHoursService
  ) {}

  ngOnInit(): void {
    this.loadBusiness();
    this.loadWorkingHours();
  }

  loadBusiness(): void {
    this.isBusinessLoading = true;
    this.businessLoadError = '';

    this.businessService.getMyBusiness().subscribe({
      next: (business) => {
        this.business = business;
        this.businessForm = {
          name: business.name,
          phone: business.phone,
          instagram: business.instagram ?? '',
          address: business.address ?? ''
        };
        this.isBusinessLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar os dados da empresa:', error);
        this.isBusinessLoading = false;
        this.businessLoadError = 'Não foi possível carregar os dados da empresa.';
      }
    });
  }

  loadWorkingHours(): void {
    this.isHoursLoading = true;
    this.hoursLoadError = '';
    this.hoursSaveError = '';
    this.hoursSaved = false;

    this.businessWorkingHoursService.getMyBusinessWorkingHours().subscribe({
      next: (response) => {
        const byDay = new Map(response.map((hour) => [hour.dayOfWeek, hour]));
        this.hasMissingWorkingDays = this.days.some((day) => !byDay.has(day.key));
        this.workingHours = this.days.map(({ key }) => {
          const configuredDay = byDay.get(key);
          return {
            dayOfWeek: key,
            active: configuredDay?.active ?? false,
            startTime: configuredDay ? this.toInputTime(configuredDay.startTime) : '',
            endTime: configuredDay ? this.toInputTime(configuredDay.endTime) : ''
          };
        });

        if (this.hasMissingWorkingDays) {
          this.hoursLoadError = 'A configuração recebida não inclui todos os dias. Recarregue ou tente novamente mais tarde.';
        }

        this.isHoursLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar os horários da empresa:', error);
        this.isHoursLoading = false;
        this.hoursLoadError = 'Não foi possível carregar os horários de funcionamento.';
      }
    });
  }

  get hasBusinessChanges(): boolean {
    if (!this.business) {
      return false;
    }

    return this.businessForm.name.trim() !== this.business.name ||
      this.normalizePhone(this.businessForm.phone) !== this.normalizePhone(this.business.phone) ||
      this.businessForm.instagram.trim() !== (this.business.instagram ?? '') ||
      this.businessForm.address.trim() !== (this.business.address ?? '');
  }

  saveBusiness(): void {
    this.businessSaved = false;
    this.businessSaveError = '';

    const name = this.businessForm.name.trim();
    const phone = this.normalizePhone(this.businessForm.phone);
    const instagram = this.businessForm.instagram.trim();
    const address = this.businessForm.address.trim();

    if (!name || name.length > 100) {
      this.businessSaveError = 'Informe um nome com até 100 caracteres.';
      return;
    }

    if (!/^\d{10,11}$/.test(phone)) {
      this.businessSaveError = 'Informe um telefone com DDD, usando 10 ou 11 números.';
      return;
    }

    if (address.length > 255) {
      this.businessSaveError = 'O endereço deve ter no máximo 255 caracteres.';
      return;
    }

    if (instagram.length > 100) {
      this.businessSaveError = 'O Instagram deve ter no máximo 100 caracteres.';
      return;
    }

    if (!this.hasBusinessChanges || this.isBusinessSaving) {
      return;
    }

    this.isBusinessSaving = true;
    this.businessService.updateMyBusiness({ name, phone, instagram, address }).subscribe({
      next: (business) => {
        this.business = business;
        this.businessForm = {
          name: business.name,
          phone: business.phone,
          instagram: business.instagram ?? '',
          address: business.address ?? ''
        };
        this.isBusinessSaving = false;
        this.businessSaved = true;
      },
      error: (error) => {
        console.error('Erro ao salvar os dados da empresa:', error);
        this.isBusinessSaving = false;
        this.businessSaveError = 'Não foi possível salvar os dados. Confira as informações e tente novamente.';
      }
    });
  }

  saveWorkingHours(): void {
    this.hoursSaved = false;
    this.hoursSaveError = '';
    this.hoursValidationError = this.validateWorkingHours();

    if (this.hoursValidationError || this.isHoursLoading || this.isHoursSaving || this.hasMissingWorkingDays) {
      return;
    }

    const requests = this.workingHours.map((hour): ReturnType<BusinessWorkingHoursService['updateMyBusinessWorkingHours']> => {
      const input: BusinessWorkingHoursUpdateDTO = {
        dayOfWeek: hour.dayOfWeek,
        active: hour.active,
        startTime: hour.startTime,
        endTime: hour.endTime
      };
      return this.businessWorkingHoursService.updateMyBusinessWorkingHours(input);
    });

    this.isHoursSaving = true;
    forkJoin(requests).subscribe({
      next: (updatedHours) => {
        this.workingHours = this.mapWorkingHours(updatedHours);
        this.isHoursSaving = false;
        this.hoursSaved = true;
      },
      error: (error) => {
        console.error('Erro ao salvar os horários da empresa:', error);
        this.isHoursSaving = false;
        this.loadWorkingHours();
        this.hoursSaveError = 'Não foi possível salvar todos os horários. Recarregamos os dados para mostrar o estado atual.';
      }
    });
  }

  copyMondayToAllDays(): void {
    const monday = this.workingHours.find((hour) => hour.dayOfWeek === 'MONDAY');
    if (!monday) {
      return;
    }

    this.workingHours = this.workingHours.map((hour) => ({
      ...hour,
      active: monday.active,
      startTime: monday.startTime,
      endTime: monday.endTime
    }));
    this.hoursSaved = false;
    this.hoursSaveError = '';
    this.hoursValidationError = '';
  }

  getDayLabel(day: BusinessWorkingDay): string {
    return this.days.find((item) => item.key === day)?.label ?? day;
  }

  getDayShortLabel(day: BusinessWorkingDay): string {
    return this.days.find((item) => item.key === day)?.shortLabel ?? day;
  }

  private mapWorkingHours(hours: BusinessWorkingHoursReturnDTO[]): BusinessWorkingHour[] {
    const byDay = new Map(hours.map((hour) => [hour.dayOfWeek, hour]));
    return this.days.map(({ key }) => {
      const hour = byDay.get(key);
      return {
        dayOfWeek: key,
        active: hour?.active ?? false,
        startTime: hour ? this.toInputTime(hour.startTime) : '',
        endTime: hour ? this.toInputTime(hour.endTime) : ''
      };
    });
  }

  private toInputTime(time: string): string {
    return time.slice(0, 5);
  }

  private normalizePhone(phone: string): string {
    return phone.replace(/\D/g, '');
  }

  private validateWorkingHours(): string {
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    for (const hour of this.workingHours) {
      if (!timePattern.test(hour.startTime) || !timePattern.test(hour.endTime)) {
        return `Informe horários válidos para ${this.getDayLabel(hour.dayOfWeek)}.`;
      }

      if (hour.startTime >= hour.endTime) {
        return `O horário de abertura deve anteceder o encerramento em ${this.getDayLabel(hour.dayOfWeek)}.`;
      }
    }

    return '';
  }
}
