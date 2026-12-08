import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ServiceReturnDTO, ServiceInput, ServiceUpdateDTO } from '../../interfaces/service/service.models';
import { StaffInput, StaffReturnDTO , StaffUpdateDTO} from '../../interfaces/staff/staff.models';

@Injectable({
  providedIn: 'root'
})
export class BarberService {

  private readonly baseUrl = '/api/staff';

  constructor(private http: HttpClient) {}

createStaff(staff: StaffInput, file?: File): Observable<StaffReturnDTO> {
  const formData = new FormData();
  formData.append('data', new Blob([JSON.stringify(staff)], { type: 'application/json' }));
  if (file) {
    formData.append('file', file);
  }
  return this.http.post<StaffReturnDTO>(
    this.baseUrl,
    formData,
    {
      withCredentials: true
    }
  );
}

  getStaffByBusiness(): Observable<StaffReturnDTO[]> {
    return this.http.get<StaffReturnDTO[]>(
      this.baseUrl,
      {
        withCredentials: true
      }
    );
  }

  getActiveStaff(): Observable<StaffReturnDTO[]> {
    return this.http.get<StaffReturnDTO[]>(
      `${this.baseUrl}/active`,
      { withCredentials: true }
    );
  }
  


  updateStaffPhoto(staffId: string, file?: File): Observable<StaffReturnDTO> {
  const formData = new FormData();

  if (file) {
    formData.append('file', file);
  }

  return this.http.put<StaffReturnDTO>(
    `${this.baseUrl}/${staffId}/photo`,
    formData,
    {
      withCredentials: true
    }
  );
}

  getStaffById(staffId: string): Observable<StaffReturnDTO> {
    return this.http.get<StaffReturnDTO>(
      `${this.baseUrl}/${staffId}`,
      {
        withCredentials: true
      }
    );
  }

  updateStaff(staffId: string, input: StaffUpdateDTO): Observable<StaffReturnDTO> {
  return this.http.put<StaffReturnDTO>(
    `${this.baseUrl}/${staffId}`,
    input,
    {
      withCredentials: true
    }
  );
}

  deleteStaff(staffId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${staffId}`, {
        withCredentials: true
      }
    );
  }



}