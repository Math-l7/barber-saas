import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  AppointmentAvailableSlotsInputDTO,
  AppointmentFilterDTO,
  AppointmentInputDTO,
  AppointmentReturnDTO,
  AvailableTimeDTO
} from '../../interfaces/appointment/appointment.models';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly baseUrl = '/api/appointments';

  constructor(private http: HttpClient) {}

  getAppointmentsByPeriod(filter: AppointmentFilterDTO): Observable<AppointmentReturnDTO[]> {
    const params = new HttpParams()
      .set('startTime', filter.startTime)
      .set('endTime', filter.endTime);

    return this.http.get<AppointmentReturnDTO[]>(`${this.baseUrl}/filter`, {
      params,
      withCredentials: true
    });
  }

  getAppointmentsByStaff(staffId: string): Observable<AppointmentReturnDTO[]> {
    return this.http.get<AppointmentReturnDTO[]>(`${this.baseUrl}/staff/${staffId}`, {
      withCredentials: true
    });
  }

  getAvailableSlots(input: AppointmentAvailableSlotsInputDTO): Observable<AvailableTimeDTO[]> {
    return this.http.post<AvailableTimeDTO[]>(`${this.baseUrl}/available-slots`, input, {
      withCredentials: true
    });
  }

  createAppointmentFromSite(
    input: AppointmentInputDTO,
    businessId: string
  ): Observable<AppointmentReturnDTO> {
    return this.http.post<AppointmentReturnDTO>(`${this.baseUrl}/${businessId}`, input, {
      withCredentials: true
    });
  }

  createAppointmentFromSystem(input: AppointmentInputDTO): Observable<AppointmentReturnDTO> {
    return this.http.post<AppointmentReturnDTO>(this.baseUrl, input, {
      withCredentials: true
    });
  }

  cancelAppointment(id: string): Observable<AppointmentReturnDTO> {
    return this.http.put<AppointmentReturnDTO>(`${this.baseUrl}/cancel/${id}`, null, {
      withCredentials: true
    });
  }

  concludeAppointment(id: string): Observable<AppointmentReturnDTO> {
    return this.http.put<AppointmentReturnDTO>(`${this.baseUrl}/conclude/${id}`, null, {
      withCredentials: true
    });
  }
}
