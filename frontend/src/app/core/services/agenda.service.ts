import { Injectable } from '@angular/core';

export interface WorkHours {
  start: string;
  end: string;
}

export interface AgendaBarber {
  id: string;
  name: string;
  color: string;
  hours: Partial<Record<number, WorkHours>>;
}

export interface AgendaServiceItem {
  id: string;
  name: string;
  price: number;
  duration: number;
}

export type AppointmentStatus = 'agendado' | 'concluido' | 'cancelado';

export interface AgendaAppointment {
  id: string;
  barberId: string;
  date: string;
  start: number;
  end: number;
  client: string;
  phone: string;
  serviceIds: string[];
  price: number;
  status: AppointmentStatus;
}

@Injectable({ providedIn: 'root' })
export class AgendaService {
  readonly barbers: AgendaBarber[] = [
    { id: 'b1', name: 'Barbeiro de teste 1', color: '#3899FA', hours: this.weekdayHours('09:00', '18:00', '09:00', '13:00') },
    { id: 'b2', name: 'Barbeiro de teste 2', color: '#16a34a', hours: this.customHours({ 2: ['10:00', '19:00'], 3: ['10:00', '19:00'], 4: ['10:00', '19:00'], 5: ['10:00', '19:00'], 6: ['10:00', '16:00'] }) },
    { id: 'b3', name: 'Barbeiro de teste 3', color: '#d97706', hours: this.customHours({ 1: ['08:00', '20:00'], 2: ['08:00', '20:00'], 3: ['08:00', '20:00'], 4: ['08:00', '20:00'], 5: ['08:00', '20:00'], 6: ['08:00', '20:00'] }) },
  ];

  readonly services: AgendaServiceItem[] = [
    { id: 's1', name: 'Corte de cabelo', price: 35, duration: 40 },
    { id: 's2', name: 'Corte + Barba', price: 55, duration: 60 },
    { id: 's3', name: 'Corte infantil', price: 30, duration: 40 },
    { id: 's4', name: 'Acabamento', price: 10, duration: 10 },
    { id: 's5', name: 'Sobrancelha', price: 15, duration: 15 },
    { id: 's6', name: 'Barba', price: 30, duration: 30 },
  ];

  private readonly appointments: AgendaAppointment[];

  constructor() {
    const today = this.startOfDay(new Date());
    const clients = [
      ['Cliente de teste 1', '(00) 00000-0001'], ['Cliente de teste 2', '(00) 00000-0002'],
      ['Cliente de teste 3', '(00) 00000-0003'], ['Cliente de teste 4', '(00) 00000-0004'],
      ['Cliente de teste 5', '(00) 00000-0005'], ['Cliente de teste 6', '(00) 00000-0006'],
    ];
    let id = 1;
    const appointments: AgendaAppointment[] = [];
    const add = (barberId: string, offset: number, start: string, serviceIds: string[], status: AppointmentStatus) => {
      const date = new Date(today);
      date.setDate(date.getDate() + offset);
      const barber = this.barbers.find(item => item.id === barberId);
      if (!barber?.hours[date.getDay()]) return;
      const selected = serviceIds.map(serviceId => this.services.find(item => item.id === serviceId)!);
      const [client, phone] = clients[id % clients.length];
      const startMinutes = this.timeToMinutes(start);
      appointments.push({
        id: `a${id++}`, barberId, date: this.toYmd(date), start: startMinutes,
        end: startMinutes + selected.reduce((total, item) => total + item.duration, 0),
        client, phone, serviceIds, price: selected.reduce((total, item) => total + item.price, 0), status,
      });
    };

    add('b1', 0, '09:00', ['s1'], 'concluido');
    add('b1', 0, '11:00', ['s2'], 'agendado');
    add('b1', 0, '14:30', ['s5'], 'agendado');
    add('b1', 0, '16:00', ['s6'], 'cancelado');
    add('b1', 1, '10:00', ['s1'], 'agendado');
    add('b1', -1, '09:30', ['s2'], 'concluido');
    add('b2', 0, '10:30', ['s1'], 'agendado');
    add('b2', 0, '13:00', ['s2'], 'concluido');
    add('b2', 2, '11:00', ['s6'], 'agendado');
    add('b3', 0, '08:30', ['s3'], 'agendado');
    add('b3', 0, '09:20', ['s4'], 'concluido');
    add('b3', 0, '15:00', ['s2'], 'agendado');
    this.appointments = appointments;
  }

  getAppointments(): AgendaAppointment[] { return this.appointments; }

  getWorkingHours(barberId: string, weekday: number): WorkHours | undefined {
    return this.barbers.find(barber => barber.id === barberId)?.hours[weekday];
  }

  setStatus(id: string, status: AppointmentStatus): void {
    const appointment = this.appointments.find(item => item.id === id);
    if (appointment && appointment.status === 'agendado') appointment.status = status;
  }

  addAppointment(input: Omit<AgendaAppointment, 'id'>): void {
    this.appointments.push({ ...input, id: `a${Date.now()}` });
  }

  timeToMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  }

  minutesToTime(value: number): string {
    return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  }

  toYmd(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  startOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  }

  private weekdayHours(weekdayStart: string, weekdayEnd: string, saturdayStart: string, saturdayEnd: string): Partial<Record<number, WorkHours>> {
    return this.customHours({ 1: [weekdayStart, weekdayEnd], 2: [weekdayStart, weekdayEnd], 3: [weekdayStart, weekdayEnd], 4: [weekdayStart, weekdayEnd], 5: [weekdayStart, weekdayEnd], 6: [saturdayStart, saturdayEnd] });
  }

  private customHours(values: Record<number, [string, string]>): Partial<Record<number, WorkHours>> {
    return Object.fromEntries(Object.entries(values).map(([day, hours]) => [day, { start: hours[0], end: hours[1] }])) as Partial<Record<number, WorkHours>>;
  }
}
