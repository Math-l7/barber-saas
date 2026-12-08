import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  BusinessWorkingHoursReturnDTO,
  BusinessWorkingHoursUpdateDTO
} from '../../interfaces/business/business.models';

@Injectable({
  providedIn: 'root'
})
export class BusinessWorkingHoursService {
  private readonly baseUrl = '/api/business-working-hours/me';

  constructor(private http: HttpClient) {}

  getMyBusinessWorkingHours(): Observable<BusinessWorkingHoursReturnDTO[]> {
    return this.http.get<BusinessWorkingHoursReturnDTO[]>(this.baseUrl, {
      withCredentials: true
    });
  }

  updateMyBusinessWorkingHours(
    input: BusinessWorkingHoursUpdateDTO
  ): Observable<BusinessWorkingHoursReturnDTO> {
    return this.http.put<BusinessWorkingHoursReturnDTO>(this.baseUrl, input, {
      withCredentials: true
    });
  }
}
