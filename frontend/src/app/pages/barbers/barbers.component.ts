import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { BarberService } from '../../core/services/barber.service';
import { StaffReturnDTO, StaffUpdateDTO } from '../../interfaces/staff/staff.models';
import {
  StaffWorkingHour,
  StaffWorkingHoursReturnDTO,
  StaffWorkingHoursUpdateDTO
} from '../../interfaces/staff/staff-working-hours.models';
import { StaffWorkingHoursService } from '../../core/services/staff-working-hours.service';
import { ButtonComponent } from '../../shared/button/button.component';
import { BarberCreateModalComponent, BarberCreateRequest } from '../../shared/barber-create-modal/barber-create-modal.component';
import { IconComponent } from '../../shared/icons/icon/icon.component';
import { StaffWorkingHoursDrawerComponent } from '../../shared/staff-working-hours-drawer/staff-working-hours-drawer.component';

@Component({
  selector: 'app-barbers',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, BarberCreateModalComponent, IconComponent, StaffWorkingHoursDrawerComponent],
  templateUrl: './barbers.component.html',
  styleUrls: ['./barbers.component.scss'],
})
export class BarbersComponent implements OnInit {
  barbers: StaffReturnDTO[] = [];
  filteredBarbers: StaffReturnDTO[] = [];
  filterText = '';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  isStatusFilterOpen = false;
  isLoading = false;
  hasError = false;
  isModalOpen = false;
  isSaving = false;
  modalErrorMessage = '';
  modalMode: 'create' | 'edit' = 'create';
  editingBarber: StaffReturnDTO | null = null;
  isDeleteConfirmOpen = false;
  barberToDelete: StaffReturnDTO | null = null;
  selectedBarber: StaffReturnDTO | null = null;
  isScheduleDrawerOpen = false;
  staffWorkingHours: StaffWorkingHour[] = [];
  staffWorkingHoursByBarber: Record<string, StaffWorkingHour[]> = {};
  private workingHoursLoadingByBarber: Record<string, boolean> = {};
  readonly workingDays: Array<{ key: StaffWorkingHour['dayOfWeek']; shortLabel: string; label: string }> = [
    { key: 'MONDAY', shortLabel: 'S', label: 'Segunda-feira' },
    { key: 'TUESDAY', shortLabel: 'T', label: 'Terça-feira' },
    { key: 'WEDNESDAY', shortLabel: 'Q', label: 'Quarta-feira' },
    { key: 'THURSDAY', shortLabel: 'Q', label: 'Quinta-feira' },
    { key: 'FRIDAY', shortLabel: 'S', label: 'Sexta-feira' },
    { key: 'SATURDAY', shortLabel: 'S', label: 'Sábado' },
    { key: 'SUNDAY', shortLabel: 'D', label: 'Domingo' }
  ];
  isScheduleLoading = false;
  isScheduleSaving = false;
  scheduleErrorMessage = '';
  private createdBarberIdForPhoto: string | null = null;
  private scheduleRequestId = 0;

  constructor(
    private barberService: BarberService,
    private staffWorkingHoursService: StaffWorkingHoursService
  ) {}

  ngOnInit(): void {
    this.loadBarbers();
  }

  loadBarbers(): void {
    this.isLoading = true;
    this.hasError = false;

    this.barberService.getStaffByBusiness().subscribe({
      next: (barbers) => {
        this.barbers = barbers;
        this.applyFilter();
        this.isLoading = false;
        this.loadWorkingHoursForBarbers(barbers);
      },
      error: (error) => {
        console.error('Erro ao carregar barbeiros:', error);
        this.isLoading = false;
        this.hasError = true;
      }
    });
  }

  applyFilter(): void {
    const query = this.filterText.trim().toLowerCase();

    this.filteredBarbers = this.barbers.filter((barber) => {
      const matchesName = !query || barber.name.toLowerCase().includes(query);
      const matchesStatus =
        this.statusFilter === 'all' ||
        (this.statusFilter === 'active' && barber.active) ||
        (this.statusFilter === 'inactive' && !barber.active);

      return matchesName && matchesStatus;
    });
  }

  toggleStatusFilter(): void {
    this.isStatusFilterOpen = !this.isStatusFilterOpen;
  }

  selectStatusFilter(status: 'all' | 'active' | 'inactive'): void {
    this.statusFilter = status;
    this.isStatusFilterOpen = false;
    this.applyFilter();
  }

  get statusFilterLabel(): string {
    return {
      all: 'Todos os status',
      active: 'Ativos',
      inactive: 'Inativos'
    }[this.statusFilter];
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('');
  }

  onAddBarber(): void {
    this.modalMode = 'create';
    this.editingBarber = null;
    this.modalErrorMessage = '';
    this.createdBarberIdForPhoto = null;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.modalMode = 'create';
    this.editingBarber = null;
    this.isSaving = false;
    this.modalErrorMessage = '';
    this.createdBarberIdForPhoto = null;
  }

  onBarberCreated(request: BarberCreateRequest): void {
    this.modalErrorMessage = '';
    this.isSaving = true;

    if (this.createdBarberIdForPhoto && request.photo) {
      this.uploadBarberPhoto(this.createdBarberIdForPhoto, request.photo);
      return;
    }

    const createPayload: { name: string; phone: string; active?: boolean } = {
      name: String(request.staff.name ?? ''),
      phone: String(request.staff.phone ?? ''),
      active: typeof request.staff.active === 'boolean' ? request.staff.active : undefined
    };

    this.barberService.createStaff(createPayload).subscribe({
      next: (barber) => {
        if (request.photo) {
          this.createdBarberIdForPhoto = barber.id;
          this.uploadBarberPhoto(barber.id, request.photo);
          return;
        }

        this.finishBarberOperation();
      },
      error: (error) => {
        console.error('Erro ao criar barbeiro:', error);
        this.isSaving = false;
        this.modalErrorMessage = 'Não foi possível criar o barbeiro. Tente novamente.';
      }
    });
  }

  onBarberUpdated(request: BarberCreateRequest): void {
    if (!this.editingBarber?.id) {
      return;
    }

    const updatedBarber = request.staff as StaffUpdateDTO;
    this.isSaving = true;
    this.modalErrorMessage = '';

    this.barberService.updateStaff(this.editingBarber.id, updatedBarber).subscribe({
      next: () => {
        if (request.photo) {
          this.uploadBarberPhoto(this.editingBarber!.id, request.photo);
          return;
        }

        this.finishBarberOperation();
      },
      error: (error) => {
        console.error('Erro ao atualizar barbeiro:', error);
        this.isSaving = false;
        this.modalErrorMessage = 'Não foi possível atualizar o barbeiro. Tente novamente.';
      }
    });
  }

  private uploadBarberPhoto(barberId: string, photo: File): void {
    this.barberService.updateStaffPhoto(barberId, photo).subscribe({
      next: () => this.finishBarberOperation(),
      error: (error) => {
        console.error('Erro ao enviar foto do barbeiro:', error);
        this.isSaving = false;
        this.modalErrorMessage = 'Barbeiro salvo, mas não foi possível enviar a foto. Tente novamente.';
      }
    });
  }

  private finishBarberOperation(): void {
    this.closeModal();
    this.loadBarbers();
  }

  onEditBarber(barber: StaffReturnDTO): void {
    this.modalMode = 'edit';
    this.editingBarber = barber;
    this.isModalOpen = true;
  }

  onDeleteBarber(barber: StaffReturnDTO): void {
    this.barberToDelete = barber;
    this.isDeleteConfirmOpen = true;
  }

  closeDeleteConfirm(): void {
    this.isDeleteConfirmOpen = false;
    this.barberToDelete = null;
  }

  confirmDeleteBarber(): void {
    if (!this.barberToDelete) {
      this.closeDeleteConfirm();
      return;
    }

    this.barberService.deleteStaff(this.barberToDelete.id).subscribe({
      next: () => {
        this.closeDeleteConfirm();
        this.loadBarbers();
      },
      error: (error) => {
        console.error('Erro ao excluir barbeiro:', error);
        this.closeDeleteConfirm();
      }
    });
  }

  onBarberSchedule(barber: StaffReturnDTO): void {
    const requestId = ++this.scheduleRequestId;
    this.selectedBarber = barber;
    this.staffWorkingHours = this.staffWorkingHoursByBarber[barber.id] ?? [];
    this.scheduleErrorMessage = '';
    this.isScheduleLoading = this.workingHoursLoadingByBarber[barber.id] ?? true;
    this.isScheduleDrawerOpen = true;

    if (this.staffWorkingHoursByBarber[barber.id] || this.workingHoursLoadingByBarber[barber.id]) {
      if (this.staffWorkingHoursByBarber[barber.id]) {
        this.isScheduleLoading = false;
      }
      return;
    }

    this.workingHoursLoadingByBarber[barber.id] = true;

    this.staffWorkingHoursService.getStaffWorkingHours(barber.id).subscribe({
      next: (workingHours) => {
        if (requestId !== this.scheduleRequestId || this.selectedBarber?.id !== barber.id) {
          return;
        }
        this.staffWorkingHours = workingHours.map((hour) => this.toDrawerHour(hour));
        this.staffWorkingHoursByBarber = {
          ...this.staffWorkingHoursByBarber,
          [barber.id]: this.staffWorkingHours
        };
        this.workingHoursLoadingByBarber[barber.id] = false;
        this.isScheduleLoading = false;
      },
      error: (error) => {
        if (requestId !== this.scheduleRequestId || this.selectedBarber?.id !== barber.id) {
          return;
        }
        console.error('Erro ao carregar horários do barbeiro:', error);
        this.workingHoursLoadingByBarber[barber.id] = false;
        this.isScheduleLoading = false;
        this.scheduleErrorMessage = 'Não foi possível carregar os horários. Tente novamente.';
      }
    });
  }

  closeScheduleDrawer(): void {
    this.scheduleRequestId += 1;
    this.isScheduleDrawerOpen = false;
    this.selectedBarber = null;
    this.staffWorkingHours = [];
    this.isScheduleLoading = false;
    this.isScheduleSaving = false;
    this.scheduleErrorMessage = '';
  }

  getWorkingHours(): StaffWorkingHour[] {
    return this.staffWorkingHours;
  }

  saveWorkingHours(workingHours: StaffWorkingHour[]): void {
    if (!this.selectedBarber) {
      return;
    }

    const staffId = this.selectedBarber.id;
    const requests = workingHours.map((hour) => {
      const input: StaffWorkingHoursUpdateDTO = {
        dayOfWeek: hour.dayOfWeek,
        startTime: hour.startTime,
        endTime: hour.endTime,
        active: hour.active
      };
      return this.staffWorkingHoursService.updateStaffWorkingHours(staffId, input);
    });

    this.isScheduleSaving = true;
    this.scheduleErrorMessage = '';

    forkJoin(requests).subscribe({
      next: (updatedHours) => {
        this.staffWorkingHours = updatedHours.map((hour) => this.toDrawerHour(hour));
        this.staffWorkingHoursByBarber = {
          ...this.staffWorkingHoursByBarber,
          [staffId]: this.staffWorkingHours
        };
        this.closeScheduleDrawer();
      },
      error: (error) => {
        console.error('Erro ao salvar horários do barbeiro:', error);
        this.isScheduleSaving = false;
        this.scheduleErrorMessage = 'Não foi possível salvar os horários. Tente novamente.';
      }
    });
  }

  private toDrawerHour(hour: StaffWorkingHoursReturnDTO): StaffWorkingHour {
    return {
      dayOfWeek: hour.dayOfWeek,
      active: hour.active,
      startTime: hour.startTime.slice(0, 5),
      endTime: hour.endTime.slice(0, 5)
    };
  }

  getWorkingHoursForBarber(barber: StaffReturnDTO): StaffWorkingHour[] {
    return this.staffWorkingHoursByBarber[barber.id] ?? [];
  }

  getWorkingHourForDay(barber: StaffReturnDTO, day: StaffWorkingHour['dayOfWeek']): StaffWorkingHour | undefined {
    return this.getWorkingHoursForBarber(barber).find((hour) => hour.dayOfWeek === day);
  }

  getWorkingHourTooltip(barber: StaffReturnDTO, day: { key: StaffWorkingHour['dayOfWeek']; label: string }): string {
    const workingHour = this.getWorkingHourForDay(barber, day.key);

    if (!workingHour || !workingHour.active) {
      return `${day.label}\nFechado`;
    }

    return `${day.label}\n${workingHour.startTime} às ${workingHour.endTime}`;
  }

  private loadWorkingHoursForBarbers(barbers: StaffReturnDTO[]): void {
    barbers.forEach((barber) => {
      if (this.staffWorkingHoursByBarber[barber.id]) {
        return;
      }

      this.workingHoursLoadingByBarber[barber.id] = true;
      this.staffWorkingHoursService.getStaffWorkingHours(barber.id).subscribe({
        next: (workingHours) => {
          const mappedWorkingHours = workingHours.map((hour) => this.toDrawerHour(hour));
          this.staffWorkingHoursByBarber = {
            ...this.staffWorkingHoursByBarber,
            [barber.id]: mappedWorkingHours
          };
          this.workingHoursLoadingByBarber[barber.id] = false;

          if (this.selectedBarber?.id === barber.id) {
            this.staffWorkingHours = mappedWorkingHours;
            this.isScheduleLoading = false;
          }
        },
        error: (error) => {
          console.error(`Erro ao carregar horários do barbeiro ${barber.id}:`, error);
          this.workingHoursLoadingByBarber[barber.id] = false;

          if (this.selectedBarber?.id === barber.id) {
            this.isScheduleLoading = false;
            this.scheduleErrorMessage = 'Não foi possível carregar os horários. Tente novamente.';
          }
        }
      });
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.status-filter-wrapper')) {
      this.isStatusFilterOpen = false;
    }
  }

}
