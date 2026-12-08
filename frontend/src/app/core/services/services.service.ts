import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ServiceReturnDTO, ServiceInput, ServiceUpdateDTO } from '../../interfaces/service/service.models';

@Injectable({
  providedIn: 'root'
})
export class ServiceService {

  private readonly baseUrl = '/api/services';

  constructor(private http: HttpClient) {}

  getServicesByBusiness(): Observable<ServiceReturnDTO[]> {
    return this.http.get<ServiceReturnDTO[]>(
      this.baseUrl,
      {
        withCredentials: true
      }
    );
  }

  getActiveServices(): Observable<ServiceReturnDTO[]> {
    return this.http.get<ServiceReturnDTO[]>(
      `${this.baseUrl}/active`,
      { withCredentials: true }
    );
  }

  getServiceById(serviceId: string): Observable<ServiceReturnDTO> {
    return this.http.get<ServiceReturnDTO>(
      `${this.baseUrl}/${serviceId}`,
      {
        withCredentials: true
      }
    );
  }

  createService(service: ServiceInput): Observable<ServiceReturnDTO> {
    return this.http.post<ServiceReturnDTO>(
      this.baseUrl,
      service,
      {
        withCredentials: true
      }
    );
  }

  deleteService(serviceId: string, businessId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${serviceId}`, {
        withCredentials: true
      }
    );
  }

  updateService(
    input: ServiceUpdateDTO,
    serviceId: string
  ): Observable<ServiceReturnDTO> {
    return this.http.put<ServiceReturnDTO>(
      `${this.baseUrl}/${serviceId}`,
      input,
      {
        withCredentials: true
      }
    );
  }

}