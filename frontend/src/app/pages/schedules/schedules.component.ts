import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { take } from 'rxjs';

import { HttpErrorResponse } from '@angular/common/http';
import { AppointmentInputDTO, AppointmentReturnDTO, AvailableTimeDTO } from '../../interfaces/appointment/appointment.models';
import { CustomerReturnDTO } from '../../interfaces/customer/customer.models';
import { ServiceReturnDTO } from '../../interfaces/service/service.models';
import { StaffReturnDTO } from '../../interfaces/staff/staff.models';
import { BarberService } from '../../core/services/barber.service';
import { CustomerService } from '../../core/services/customer.service';
import { ServiceService } from '../../core/services/services.service';
import { ButtonComponent } from '../../shared/button/button.component';
import { IconComponent } from '../../shared/icons/icon/icon.component';
import { AppointmentService } from '../../core/services/appointment.service';

export type ScheduleStatus = 'agendado' | 'concluido' | 'cancelado';

export interface ScheduleItem {
  id: string;
  staffId: string;
  cliente: string;
  telefone: string;
  servico: string;
  serviceIds: string[];
  barbeiro: string;
  horario: string;
  preco: number;
  status: ScheduleStatus;
  duracao: number;
  data: string;
}

interface ScheduleForm {
  cliente: string;
  telefone: string;
  serviceIds: string[];
  barbeiro: string;
  horario: string;
  preco: number;
  status: ScheduleStatus;
  duracao: number;
  data: string;
}

interface TimelineBlock {
  schedule: ScheduleItem;
  column: number;
  columnCount: number;
}

interface TimelineGroup {
  key: string;
  start: number;
  end: number;
  blocks: TimelineBlock[];
}

interface CalendarDay {
  date: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isDisabled?: boolean;
}

@Component({
  selector: 'app-schedules',
  imports: [CommonModule, FormsModule, ButtonComponent, IconComponent],
  templateUrl: './schedules.component.html',
  styleUrl: './schedules.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:click)': 'onDocumentClick($event)' }
})
export class SchedulesComponent implements OnInit {
  barbers: string[] = ['Todos os barbeiros'];
  services: ServiceReturnDTO[] = [];
  customers: CustomerReturnDTO[] = [];
  staff: StaffReturnDTO[] = [];
  readonly timelineStart = 8 * 60;
  readonly timelineEnd = 19 * 60;
  readonly timelineScale = 0.82;

  schedules: ScheduleItem[] = [];

  filteredSchedules: ScheduleItem[] = [];
  selectedScheduleId: string | null = null;
  hoveredScheduleId: string | null = null;
  selectedDate = this.minimumAppointmentDate;
  selectedBarber = this.barbers[0];
  statusFilter: 'todos' | ScheduleStatus = 'todos';
  isBarberFilterOpen = false;
  isDatePickerOpen = false;
  isStatusFilterOpen = false;
  isAppointmentDatePickerOpen = false;
  isTimeDropdownOpen = false;
  calendarMonth = this.parseLocalDate(this.selectedDate);
  appointmentCalendarMonth = this.parseLocalDate(this.minimumAppointmentDate);
  readonly calendarWeekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  isDeleteConfirmOpen = false;
  scheduleToDelete: ScheduleItem | null = null;
  isLoadingSchedules = false;
  actionLoadingId: string | null = null;
  actionLoadingType: 'concluir' | 'cancelar' | null = null;
  actionFeedback = '';
  errorMessage = '';
  isModalOpen = false;
  wizardStep = 1;
  form: ScheduleForm = this.emptyForm();
  availableSlots: AvailableTimeDTO[] = [];
  isLoadingSlots = false;
  isSavingAppointment = false;
  modalErrorMessage = '';
  expandedTimelineGroups = new Set<string>();

  constructor(
    private barberService: BarberService,
    private customerService: CustomerService,
    private serviceService: ServiceService,
    private appointmentService: AppointmentService,
    private changeDetectorRef: ChangeDetectorRef,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.pipe(take(1)).subscribe(params => {
      if (params.get('novo') !== 'true') return;

      this.openCreateModal();
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { novo: null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      }).catch(error => console.error('Erro ao limpar o parâmetro de novo agendamento:', error));
    });
    this.loadSchedules();
    this.loadStaff();
    this.loadServices();
    this.loadCustomers();
  }

  loadStaff(): void {
    this.barberService.getStaffByBusiness().subscribe({
      next: staff => {
        this.staff = staff.filter(item => item.active);
        this.barbers = ['Todos os barbeiros', ...this.staff.map(item => item.name)];
      },
      error: error => console.error('Erro ao carregar barbeiros:', error)
    });
  }

  loadServices(): void {
    this.serviceService.getServicesByBusiness().subscribe({
      next: services => this.services = services.filter(item => item.active),
      error: error => console.error('Erro ao carregar serviços:', error)
    });
  }

  loadCustomers(): void {
    this.customerService.getCustomersByBusiness().subscribe({
      next: customers => this.customers = customers,
      error: error => console.error('Erro ao carregar clientes:', error)
    });
  }

  loadSchedules(): void {
    const startTime = `${this.selectedDate}T00:00:00`;
    const endTime = `${this.selectedDate}T23:59:59`;
    this.isLoadingSchedules = true;
    this.errorMessage = '';
    this.appointmentService.getAppointmentsByPeriod({ startTime, endTime }).subscribe({
      next: appointments => {
        this.schedules = appointments.map(appointment => this.toScheduleItem(appointment));
        this.isLoadingSchedules = false;
        this.errorMessage = '';
        this.applyFilter();
        this.changeDetectorRef.markForCheck();
      },
      error: error => {
        console.error('Erro ao carregar agendamentos:', error);
        this.isLoadingSchedules = false;
        this.errorMessage = this.apiError(error, 'Não foi possível carregar os agendamentos.');
        this.schedules = [];
        this.applyFilter();
        this.changeDetectorRef.markForCheck();
      }
    });
  }

  applyFilter(): void {
    this.filteredSchedules = this.schedules
      .filter((schedule) => schedule.data === this.selectedDate)
      .filter((schedule) => this.selectedBarber === this.barbers[0] || schedule.staffId === this.selectedStaffId)
      .filter((schedule) => this.statusFilter === 'todos' || schedule.status === this.statusFilter)
      .sort((first, second) => this.toMinutes(first.horario) - this.toMinutes(second.horario));

    if (this.selectedScheduleId && !this.filteredSchedules.some((schedule) => schedule.id === this.selectedScheduleId)) {
      this.selectedScheduleId = null;
    }
  }

  onDateChanged(): void {
    this.loadSchedules();
  }

  toggleBarberFilter(): void {
    this.isBarberFilterOpen = !this.isBarberFilterOpen;
    this.isDatePickerOpen = false;
    this.isStatusFilterOpen = false;
  }

  onBarberChanged(): void {
    this.isBarberFilterOpen = false;
    this.applyFilter();
  }

  selectBarber(barber: string): void {
    this.selectedBarber = barber;
    this.onBarberChanged();
  }

  toggleDatePicker(): void {
    this.isDatePickerOpen = !this.isDatePickerOpen;
    this.isBarberFilterOpen = false;
    this.isStatusFilterOpen = false;

    if (this.isDatePickerOpen) {
      this.calendarMonth = this.parseLocalDate(this.selectedDate);
    }
  }

  changeCalendarMonth(offset: number): void {
    this.calendarMonth = new Date(
      this.calendarMonth.getFullYear(),
      this.calendarMonth.getMonth() + offset,
      1
    );
  }

  selectCalendarDate(date: string): void {
    this.selectedDate = date;
    this.calendarMonth = this.parseLocalDate(date);
    this.isDatePickerOpen = false;
    this.onDateChanged();
  }

  selectToday(): void {
    this.selectCalendarDate(this.minimumAppointmentDate);
  }

  get calendarMonthLabel(): string {
    return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(this.calendarMonth);
  }

  get calendarDays(): CalendarDay[] {
    return this.buildCalendarDays(this.calendarMonth, this.selectedDate);
  }

  get appointmentCalendarDays(): CalendarDay[] {
    return this.buildCalendarDays(
      this.appointmentCalendarMonth,
      this.form.data,
      this.minimumAppointmentDate
    );
  }

  private buildCalendarDays(month: Date, selectedDate: string, minimumDate?: string): CalendarDay[] {
    const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
    const firstCalendarDate = new Date(
      firstOfMonth.getFullYear(),
      firstOfMonth.getMonth(),
      1 - mondayOffset
    );
    const today = this.minimumAppointmentDate;

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(
        firstCalendarDate.getFullYear(),
        firstCalendarDate.getMonth(),
        firstCalendarDate.getDate() + index
      );
      const dateKey = this.dateKey(date);

      return {
        date: dateKey,
        dayNumber: date.getDate(),
        isCurrentMonth: date.getMonth() === month.getMonth(),
        isToday: dateKey === today,
        isSelected: dateKey === selectedDate,
        isDisabled: minimumDate ? dateKey < minimumDate : false
      };
    });
  }

  formatSelectedDate(): string {
    return new Intl.DateTimeFormat('pt-BR').format(this.parseLocalDate(this.selectedDate));
  }

  formatCalendarDay(date: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(this.parseLocalDate(date));
  }

  get appointmentCalendarMonthLabel(): string {
    return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
      .format(this.appointmentCalendarMonth);
  }

  formatAppointmentDate(): string {
    return new Intl.DateTimeFormat('pt-BR').format(this.parseLocalDate(this.form.data));
  }

  toggleAppointmentDatePicker(): void {
    this.isAppointmentDatePickerOpen = !this.isAppointmentDatePickerOpen;
    this.isTimeDropdownOpen = false;

    if (this.isAppointmentDatePickerOpen) {
      this.appointmentCalendarMonth = this.parseLocalDate(this.form.data);
    }
  }

  changeAppointmentCalendarMonth(offset: number): void {
    this.appointmentCalendarMonth = new Date(
      this.appointmentCalendarMonth.getFullYear(),
      this.appointmentCalendarMonth.getMonth() + offset,
      1
    );
  }

  selectAppointmentCalendarDate(date: string): void {
    if (date < this.minimumAppointmentDate) return;

    this.form = { ...this.form, data: date, horario: '' };
    this.modalErrorMessage = '';
    this.appointmentCalendarMonth = this.parseLocalDate(date);
    this.isAppointmentDatePickerOpen = false;
    this.isTimeDropdownOpen = false;
    this.loadAvailableSlots();
  }

  selectAppointmentToday(): void {
    this.selectAppointmentCalendarDate(this.minimumAppointmentDate);
  }

  toggleTimeDropdown(): void {
    if (this.isLoadingSlots || this.availableSlots.length === 0) return;

    this.isTimeDropdownOpen = !this.isTimeDropdownOpen;
    this.isAppointmentDatePickerOpen = false;
  }

  selectAppointmentTime(slot: AvailableTimeDTO): void {
    this.form = { ...this.form, horario: this.slotTime(slot) };
    this.modalErrorMessage = '';
    this.isTimeDropdownOpen = false;
  }

  toggleStatusFilter(): void {
    this.isStatusFilterOpen = !this.isStatusFilterOpen;
    this.isBarberFilterOpen = false;
    this.isDatePickerOpen = false;
  }

  selectStatusFilter(status: 'todos' | ScheduleStatus): void {
    this.statusFilter = status;
    this.isStatusFilterOpen = false;
    this.isBarberFilterOpen = false;
    this.isDatePickerOpen = false;
    this.applyFilter();
  }

  openCreateModal(): void {
    this.form = { ...this.emptyForm(), data: this.minimumAppointmentDate };
    this.wizardStep = 1;
    this.availableSlots = [];
    this.isAppointmentDatePickerOpen = false;
    this.isTimeDropdownOpen = false;
    this.modalErrorMessage = '';
    this.isModalOpen = true;
  }

  closeCreateModal(): void {
    if (this.isSavingAppointment) return;
    this.isModalOpen = false;
    this.isAppointmentDatePickerOpen = false;
    this.isTimeDropdownOpen = false;
  }

  get selectedFormServices(): ServiceReturnDTO[] {
    return this.services.filter(service => this.form.serviceIds.includes(service.id));
  }

  get formTotalPrice(): number {
    return this.selectedFormServices.reduce((total, service) => total + service.price, 0);
  }

  get formTotalDuration(): number {
    return this.selectedFormServices.reduce((total, service) => total + service.durationMinutes, 0);
  }

  get selectedStaff(): StaffReturnDTO | undefined {
    return this.staff.find(staff => staff.id === this.form.barbeiro);
  }

  get canContinueWizard(): boolean {
    if (this.wizardStep === 1) return this.form.serviceIds.length > 0;
    if (this.wizardStep === 2) return !!this.form.barbeiro;
    return !!this.form.data && !!this.form.horario && !!this.form.cliente.trim()
      && this.form.telefone.replace(/\D/g, '').length >= 10;
  }

  toggleWizardService(serviceId: string): void {
    const serviceIds = this.form.serviceIds.includes(serviceId)
      ? this.form.serviceIds.filter(id => id !== serviceId)
      : [...this.form.serviceIds, serviceId];
    const selectedServices = this.services.filter(service => serviceIds.includes(service.id));
    this.form = {
      ...this.form,
      serviceIds,
      preco: selectedServices.reduce((total, service) => total + service.price, 0),
      duracao: selectedServices.reduce((total, service) => total + service.durationMinutes, 0),
      horario: ''
    };
    this.availableSlots = [];
  }

  selectWizardBarber(staffId: string): void {
    this.form = { ...this.form, barbeiro: staffId, horario: '' };
    this.availableSlots = [];
  }

  nextWizardStep(): void {
    if (!this.canContinueWizard) return;
    this.modalErrorMessage = '';
    if (this.wizardStep === 2) this.loadAvailableSlots();
    this.wizardStep = Math.min(3, this.wizardStep + 1);
  }

  previousWizardStep(): void {
    this.modalErrorMessage = '';
    this.wizardStep = Math.max(1, this.wizardStep - 1);
  }

  goToWizardStep(step: number): void {
    if (step === 1 || (step === 2 && this.form.serviceIds.length > 0) || (step === 3 && this.form.serviceIds.length > 0 && !!this.form.barbeiro)) {
      if (step === 3) this.loadAvailableSlots();
      this.wizardStep = step;
    }
  }

  loadAvailableSlots(): void {
    if (!this.form.barbeiro || !this.form.data || this.form.serviceIds.length === 0) return;
    this.isLoadingSlots = true;
    this.availableSlots = [];
    this.form = { ...this.form, horario: '' };
    this.isTimeDropdownOpen = false;
    this.appointmentService.getAvailableSlots({
      staffId: this.form.barbeiro,
      date: this.form.data,
      serviceIds: [...this.form.serviceIds]
    }).subscribe({
      next: slots => {
        this.availableSlots = slots;
        this.isLoadingSlots = false;
        this.changeDetectorRef.detectChanges();
      },
      error: error => {
        this.isLoadingSlots = false;
        this.modalErrorMessage = this.apiError(error, 'Não foi possível carregar os horários disponíveis.');
      }
    });
  }

  slotTime(slot: AvailableTimeDTO): string {
    return slot.startTime.substring(11, 16);
  }

  onCustomerPhoneChanged(phone: string): void {
    const digits = phone.replace(/\D/g, '');
    const customer = digits.length >= 10
      ? this.customers.find(item => item.cellphone.replace(/\D/g, '') === digits)
      : undefined;

    this.form.telefone = phone;
    if (customer) {
      this.form.cliente = customer.name;
    }
    this.changeDetectorRef.markForCheck();
  }

  get matchedCustomer(): CustomerReturnDTO | undefined {
    const digits = this.form.telefone.replace(/\D/g, '');
    if (digits.length < 10) return undefined;
    return this.customers.find(customer => customer.cellphone.replace(/\D/g, '') === digits);
  }

  get customerLookupMessage(): string {
    if (this.form.telefone.replace(/\D/g, '').length < 10) return '';
    return this.matchedCustomer
      ? `Cliente encontrado: ${this.matchedCustomer.name}`
      : 'Novo cliente será criado automaticamente.';
  }

  saveAppointment(): void {
    if (!this.canContinueWizard) return;
    const input: AppointmentInputDTO = {
      name: this.form.cliente.trim(),
      cellphone: this.form.telefone.replace(/\D/g, ''),
      staffId: this.form.barbeiro,
      services: [...this.form.serviceIds],
      date: `${this.form.data}T${this.form.horario}:00`
    };
    this.isSavingAppointment = true;
    this.modalErrorMessage = '';
    this.appointmentService.createAppointmentFromSystem(input).subscribe({
      next: appointment => {
        this.schedules = [...this.schedules, this.toScheduleItem(appointment)];
        this.isSavingAppointment = false;
        this.isModalOpen = false;
        this.applyFilter();
        this.changeDetectorRef.markForCheck();
      },
      error: error => {
        this.isSavingAppointment = false;
        this.modalErrorMessage = this.apiError(error, 'Não foi possível criar o agendamento.');
        this.changeDetectorRef.markForCheck();
      }
    });
  }

  onDeleteSchedule(schedule: ScheduleItem): void {
    this.scheduleToDelete = schedule;
    this.isDeleteConfirmOpen = true;
  }

  confirmDeleteSchedule(): void {
    this.closeDeleteConfirm();
  }

  cancelAppointment(schedule: ScheduleItem): void {
    if (this.isActionBlocked(schedule)) return;
    this.actionLoadingId = schedule.id;
    this.actionLoadingType = 'cancelar';
    this.actionFeedback = '';
    this.errorMessage = '';
    this.appointmentService.cancelAppointment(schedule.id).subscribe({
      next: appointment => {
        this.replaceSchedule(appointment);
        this.actionFeedback = `Agendamento de ${schedule.cliente} cancelado com sucesso.`;
        this.clearActionState();
      },
      error: error => {
        this.errorMessage = this.apiError(error, 'Não foi possível cancelar o agendamento.');
        this.clearActionState();
      }
    });
  }

  concludeAppointment(schedule: ScheduleItem): void {
    if (this.isActionBlocked(schedule)) return;
    this.actionLoadingId = schedule.id;
    this.actionLoadingType = 'concluir';
    this.actionFeedback = '';
    this.errorMessage = '';
    this.appointmentService.concludeAppointment(schedule.id).subscribe({
      next: appointment => {
        this.replaceSchedule(appointment);
        this.actionFeedback = `Agendamento de ${schedule.cliente} concluído com sucesso.`;
        this.clearActionState();
      },
      error: error => {
        this.errorMessage = this.apiError(error, 'Não foi possível concluir o agendamento.');
        this.clearActionState();
      }
    });
  }

  isActionBlocked(schedule: ScheduleItem): boolean {
    return schedule.status === 'concluido'
      || schedule.status === 'cancelado'
      || this.actionLoadingId !== null;
  }

  isActionLoading(schedule: ScheduleItem, type: 'concluir' | 'cancelar'): boolean {
    return this.actionLoadingId === schedule.id && this.actionLoadingType === type;
  }

  private clearActionState(): void {
    this.actionLoadingId = null;
    this.actionLoadingType = null;
  }

  closeDeleteConfirm(): void {
    this.isDeleteConfirmOpen = false;
    this.scheduleToDelete = null;
  }

  selectSchedule(schedule: ScheduleItem): void {
    this.selectedScheduleId = schedule.id;
  }

  setHoveredSchedule(schedule: ScheduleItem | null): void {
    this.hoveredScheduleId = schedule?.id ?? null;
  }

  statusLabel(status: ScheduleStatus): string {
    return { agendado: 'Agendado', concluido: 'Concluído', cancelado: 'Cancelado' }[status];
  }

  get statusFilterLabel(): string {
    return this.statusFilter === 'todos' ? 'Todos' : this.statusLabel(this.statusFilter);
  }

  get timelineSchedules(): ScheduleItem[] {
    return this.filteredSchedules;
  }

  get timelineHeight(): number {
    return this.timelineHours()
      .filter(hour => hour < this.timelineEnd)
      .reduce((height, hour) => height + this.timelineHourHeight(hour), 0);
  }

  timelineHourTop(hour: number): number {
    return this.timelineHours()
      .filter(currentHour => currentHour < hour)
      .reduce((top, currentHour) => top + this.timelineHourHeight(currentHour), 0);
  }

  timelinePosition(minutes: number): number {
    const hour = Math.floor(minutes / 60) * 60;
    return this.timelineHourTop(hour) + (minutes - hour) * this.timelineScale;
  }

  timelineHourHeight(hour: number): number {
    const schedulesInHour = this.timelineHourSchedules(hour);
    const baseHeight = 60 * this.timelineScale;
    const cardHeight = 32;
    const cardGap = 18;
    return Math.max(baseHeight, schedulesInHour.length * cardHeight + Math.max(0, schedulesInHour.length - 1) * cardGap + 16);
  }

  private timelineHourSchedules(hour: number): ScheduleItem[] {
    return this.timelineSchedules
      .filter(schedule => {
        const start = this.toMinutes(schedule.horario);
        return start >= hour && start < hour + 60;
      })
      .sort((first, second) => this.toMinutes(first.horario) - this.toMinutes(second.horario));
  }

  timelineGroups(): TimelineGroup[] {
    const sortedSchedules = [...this.timelineSchedules]
      .sort((first, second) => this.toMinutes(first.horario) - this.toMinutes(second.horario));
    const groups: TimelineGroup[] = [];

    for (const schedule of sortedSchedules) {
      const start = this.toMinutes(schedule.horario);
      const end = this.timelineVisualEnd(schedule);
      const currentGroup = groups[groups.length - 1];

      if (!currentGroup || start >= currentGroup.end) {
        groups.push({ key: schedule.id, start, end, blocks: [{ schedule, column: 0, columnCount: 1 }] });
        continue;
      }

      currentGroup.end = Math.max(currentGroup.end, end);
      let column = 0;
      while (currentGroup.blocks.some(block => block.column === column
        && this.timelineVisualEnd(block.schedule) > start)) {
        column++;
      }
      currentGroup.blocks.push({ schedule, column, columnCount: column + 1 });
      const columnCount = Math.max(...currentGroup.blocks.map(block => block.column + 1));
      currentGroup.blocks.forEach(block => block.columnCount = columnCount);
    }

    return groups;
  }

  timelineVisibleBlocks(group: TimelineGroup): TimelineBlock[] {
    return this.expandedTimelineGroups.has(group.key)
      ? group.blocks
      : group.blocks.filter(block => block.column < this.timelineVisibleColumns(group));
  }

  timelineGroupHasOverflow(group: TimelineGroup): boolean {
    return group.blocks.some(block => block.column >= this.timelineVisibleColumns(group));
  }

  timelineGroupOverflowCount(group: TimelineGroup): number {
    return group.blocks.filter(block => block.column >= this.timelineVisibleColumns(group)).length;
  }

  timelineVisibleColumns(group: TimelineGroup): number {
    return group.blocks.length > 3 ? 2 : group.blocks.reduce((highest, block) => Math.max(highest, block.column + 1), 1);
  }

  timelineBlockLeft(block: TimelineBlock): number {
    if (this.timelineHourSchedules(Math.floor(this.toMinutes(block.schedule.horario) / 60) * 60).length > 1) return 0;
    const visibleColumns = this.expandedTimelineGroups.has(this.timelineGroupKey(block.schedule))
      ? block.columnCount
      : Math.min(block.columnCount, 3);
    return (block.column / visibleColumns) * 100;
  }

  timelineBlockWidth(block: TimelineBlock): number {
    if (this.timelineHourSchedules(Math.floor(this.toMinutes(block.schedule.horario) / 60) * 60).length > 1) return 98;
    const visibleColumns = this.expandedTimelineGroups.has(this.timelineGroupKey(block.schedule))
      ? block.columnCount
      : Math.min(block.columnCount, 3);
    return (100 / visibleColumns) - 1;
  }

  toggleTimelineGroup(groupKey: string): void {
    const expanded = new Set(this.expandedTimelineGroups);
    if (expanded.has(groupKey)) expanded.delete(groupKey);
    else expanded.add(groupKey);
    this.expandedTimelineGroups = expanded;
  }

  timelineGroupKey(schedule: ScheduleItem): string {
    return this.timelineGroups().find(group => group.blocks.some(block => block.schedule.id === schedule.id))?.key ?? schedule.id;
  }

  private get selectedStaffId(): string | undefined {
    return this.staff.find(item => item.name === this.selectedBarber)?.id;
  }

  get freeSlots(): Array<{ top: number; height: number }> {
    const occupied = this.timelineSchedules
      .map((schedule) => ({ start: this.toMinutes(schedule.horario), end: this.toMinutes(schedule.horario) + schedule.duracao }))
      .sort((first, second) => first.start - second.start);
    const slots: Array<{ top: number; height: number; label: string }> = [];
    let cursor = this.timelineStart;
    for (const appointment of occupied) {
      this.addFreeSlots(slots, cursor, appointment.start);
      cursor = Math.max(cursor, appointment.end);
    }
    this.addFreeSlots(slots, cursor, this.timelineEnd);
    return slots;
  }

  private addFreeSlots(slots: Array<{ top: number; height: number }>, start: number, end: number): void {
    let cursor = start;
    let availableStart: number | null = null;
    while (cursor < end - 14) {
      const hour = Math.floor(cursor / 60) * 60;
      const segmentEnd = Math.min(end, hour + 60);
      if (this.timelineHourSchedules(hour).length <= 1) {
        availableStart ??= cursor;
      } else if (availableStart !== null) {
        if (cursor - availableStart > 14) slots.push(this.createSlot(availableStart, cursor));
        availableStart = null;
      }
      cursor = segmentEnd;
    }
    if (availableStart !== null && end - availableStart > 14) {
      slots.push(this.createSlot(availableStart, end));
    }
  }

  timelineTop(schedule: ScheduleItem): number {
    const start = this.toMinutes(schedule.horario);
    const hour = Math.floor(start / 60) * 60;
    const schedulesInHour = this.timelineHourSchedules(hour);
    const index = schedulesInHour.findIndex(item => item.id === schedule.id);
    if (schedulesInHour.length > 1) return this.timelineHourTop(hour) + 8 + index * 50;
    return this.timelineHourTop(hour) + (start - hour) * this.timelineScale;
  }

  timelineBlockHeight(schedule: ScheduleItem): number {
    return Math.max(schedule.duracao * this.timelineScale, 32);
  }

  timelineBlockDisplayHeight(schedule: ScheduleItem): number {
    const height = this.timelineBlockHeight(schedule);
    const end = this.toMinutes(schedule.horario) + schedule.duracao;
    const hasConsecutiveAppointment = this.timelineSchedules.some(
      candidate => candidate.id !== schedule.id && this.toMinutes(candidate.horario) === end
    );
    return hasConsecutiveAppointment ? Math.max(height - 8, 16) : height;
  }

  private timelineVisualEnd(schedule: ScheduleItem): number {
    return this.toMinutes(schedule.horario) + this.timelineBlockHeight(schedule) / this.timelineScale;
  }
  timeLabel(minutes: number): string { return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`; }
  toMinutes(value: string): number { const [hours, minutes] = value.split(':').map(Number); return hours * 60 + minutes; }
  timelineHours(): number[] { return Array.from({ length: 12 }, (_, index) => (8 + index) * 60); }

  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.status-filter-wrapper')) this.isStatusFilterOpen = false;
    if (!target?.closest('.barber-filter-wrapper')) this.isBarberFilterOpen = false;
    if (!target?.closest('.date-filter-wrapper')) this.isDatePickerOpen = false;
    if (!target?.closest('.appointment-date-picker-wrapper')) this.isAppointmentDatePickerOpen = false;
    if (!target?.closest('.appointment-time-picker-wrapper')) this.isTimeDropdownOpen = false;
  }

  private createSlot(start: number, end: number): { top: number; height: number } {
    return {
      top: this.timelinePosition(start),
      height: this.timelinePosition(end) - this.timelinePosition(start)
    };
  }

  private replaceSchedule(appointment: AppointmentReturnDTO): void {
    const updated = this.toScheduleItem(appointment);
    this.schedules = this.schedules.map(schedule => schedule.id === updated.id ? updated : schedule);
    this.applyFilter();
  }

  private toScheduleItem(appointment: AppointmentReturnDTO): ScheduleItem {
    const startAt = appointment.startAt.substring(0, 19);
    const endAt = appointment.endAt.substring(0, 19);
    return {
      id: appointment.id,
      staffId: appointment.staffId,
      cliente: appointment.customerName,
      telefone: appointment.customerCellphone,
      servico: appointment.services.join(' + '),
      serviceIds: appointment.services
        .map(serviceName => this.services.find(service => service.name === serviceName)?.id)
        .filter((serviceId): serviceId is string => serviceId !== undefined),
      barbeiro: appointment.staffName,
      horario: startAt.substring(11, 16),
      preco: appointment.totalPrice,
      status: this.toScheduleStatus(appointment.status),
      duracao: Math.max(0, Math.round((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000)),
      data: startAt.substring(0, 10)
    };
  }

  private toScheduleStatus(status: AppointmentReturnDTO['status']): ScheduleStatus {
    const statusMap: Record<AppointmentReturnDTO['status'], ScheduleStatus> = {
      SCHEDULED: 'agendado',
      PENDING: 'agendado',
      CONCLUDED: 'concluido',
      CANCELLED: 'cancelado'
    };
    return statusMap[status];
  }

  private apiError(error: HttpErrorResponse, fallback: string): string {
    const message = typeof error?.error === 'string' ? error.error : error?.error?.message;
    if (message && message !== 'Ocorreu um erro interno.') return message;
    if (error?.status === 0) return 'Não foi possível conectar ao servidor.';
    if (error?.status >= 500) return 'O servidor não conseguiu processar a solicitação. Verifique o log do backend.';
    return message || fallback;
  }

  private emptyForm(): ScheduleForm {
    return {
      cliente: '',
      telefone: '',
      serviceIds: [],
      barbeiro: '',
      horario: '',
      preco: 0,
      status: 'agendado',
      duracao: 0,
      data: this.selectedDate
    };
  }

  get minimumAppointmentDate(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private parseLocalDate(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  private dateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

}
