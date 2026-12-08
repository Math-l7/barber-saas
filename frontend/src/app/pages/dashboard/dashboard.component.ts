import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AppointmentService } from '../../core/services/appointment.service';
import { AppointmentReturnDTO, AppointmentStatus } from '../../interfaces/appointment/appointment.models';
import { IconComponent } from '../../shared/icons/icon/icon.component';

interface DashboardMetric {
  label: string;
  value: number;
  description: string;
  icon: string;
  tone: 'blue' | 'amber' | 'green' | 'red';
}

interface BarberSummary {
  name: string;
  count: number;
  percentage: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  appointments: AppointmentReturnDTO[] = [];
  isLoading = true;
  errorMessage = '';
  readonly today = new Date();

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    const date = this.localDateKey(this.today);
    this.isLoading = true;
    this.errorMessage = '';

    this.appointmentService.getAppointmentsByPeriod({
      startTime: `${date}T00:00:00`,
      endTime: `${date}T23:59:59`
    }).subscribe({
      next: appointments => {
        this.appointments = appointments;
        this.isLoading = false;
      },
      error: error => {
        console.error('Erro ao carregar o resumo do dashboard:', error);
        this.appointments = [];
        this.isLoading = false;
        this.errorMessage = 'Não foi possível carregar o resumo de hoje.';
      }
    });
  }

  get greeting(): string {
    const hour = this.today.getHours();
    if (hour < 12) return 'Bom dia!';
    if (hour < 18) return 'Boa tarde!';
    return 'Boa noite!';
  }

  get dateLabel(): string {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(this.today);
  }

  get metrics(): DashboardMetric[] {
    return [
      {
        label: 'Agendamentos hoje',
        value: this.appointments.length,
        description: 'Total na agenda',
        icon: 'calendar',
        tone: 'blue'
      },
      {
        label: 'Em aberto',
        value: this.countByStatus('SCHEDULED') + this.countByStatus('PENDING'),
        description: 'Aguardando atendimento',
        icon: 'hourglass',
        tone: 'amber'
      },
      {
        label: 'Concluídos',
        value: this.countByStatus('CONCLUDED'),
        description: 'Atendimentos finalizados',
        icon: 'circle-check',
        tone: 'green'
      },
      {
        label: 'Cancelados',
        value: this.countByStatus('CANCELLED'),
        description: 'No dia de hoje',
        icon: 'calendar-x',
        tone: 'red'
      }
    ];
  }

  get upcomingAppointments(): AppointmentReturnDTO[] {
    const now = Date.now();
    return this.appointments
      .filter(appointment =>
        (appointment.status === 'SCHEDULED' || appointment.status === 'PENDING')
        && new Date(appointment.startAt).getTime() >= now
      )
      .sort((first, second) => new Date(first.startAt).getTime() - new Date(second.startAt).getTime())
      .slice(0, 5);
  }

  get barberSummaries(): BarberSummary[] {
    const counts = new Map<string, number>();
    this.appointments
      .filter(appointment => appointment.status !== 'CANCELLED')
      .forEach(appointment => {
        counts.set(appointment.staffName, (counts.get(appointment.staffName) ?? 0) + 1);
      });

    const summaries = [...counts.entries()]
      .map(([name, count]) => ({ name, count, percentage: 0 }))
      .sort((first, second) => second.count - first.count || first.name.localeCompare(second.name, 'pt-BR'));
    const highestCount = summaries[0]?.count ?? 0;

    return summaries.map(summary => ({
      ...summary,
      percentage: highestCount ? (summary.count / highestCount) * 100 : 0
    }));
  }

  statusLabel(status: AppointmentStatus): string {
    return {
      SCHEDULED: 'Agendado',
      PENDING: 'Pendente',
      CONCLUDED: 'Concluído',
      CANCELLED: 'Cancelado'
    }[status];
  }

  formatTime(value: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  }

  private countByStatus(status: AppointmentStatus): number {
    return this.appointments.filter(appointment => appointment.status === status).length;
  }

  private localDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
