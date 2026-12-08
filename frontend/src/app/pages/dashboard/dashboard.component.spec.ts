import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppointmentService } from '../../core/services/appointment.service';
import { AppointmentReturnDTO, AppointmentStatus } from '../../interfaces/appointment/appointment.models';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let getAppointmentsByPeriod: ReturnType<typeof vi.fn>;

  const createAppointment = (
    id: string,
    status: AppointmentStatus,
    staffName: string
  ): AppointmentReturnDTO => ({
    id,
    businessId: 'business-1',
    customerId: `customer-${id}`,
    customerName: `Cliente ${id}`,
    customerCellphone: '00000000000',
    staffId: `staff-${staffName}`,
    staffName,
    services: ['Corte'],
    startAt: new Date().toISOString(),
    endAt: new Date(Date.now() + 30 * 60_000).toISOString(),
    totalPrice: 55,
    status
  });

  beforeEach(async () => {
    getAppointmentsByPeriod = vi.fn().mockReturnValue(of([
      createAppointment('1', 'SCHEDULED', 'Barbeiro de teste 1'),
      createAppointment('2', 'PENDING', 'Barbeiro de teste 1'),
      createAppointment('3', 'CONCLUDED', 'Barbeiro de teste 2'),
      createAppointment('4', 'CANCELLED', 'Barbeiro de teste 2')
    ]));

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        {
          provide: AppointmentService,
          useValue: { getAppointmentsByPeriod }
        }
      ]
    }).compileComponents();
  });

  it('creates the dashboard and loads today appointments', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(getAppointmentsByPeriod).toHaveBeenCalled();
    expect(fixture.componentInstance.metrics.map(metric => metric.value)).toEqual([4, 2, 1, 1]);
  });

  it('counts barber summaries without cancelled appointments', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.barberSummaries).toEqual([
      { name: 'Barbeiro de teste 1', count: 2, percentage: 100 },
      { name: 'Barbeiro de teste 2', count: 1, percentage: 50 }
    ]);
  });
});
