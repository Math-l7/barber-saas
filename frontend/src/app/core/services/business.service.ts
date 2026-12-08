import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  BusinessReturnDTO,
  BusinessUpdateInputDTO
} from '../../interfaces/business/business.models';

@Injectable({
  providedIn: 'root'
})
export class BusinessService {
  private readonly baseUrl = '/api/business/me';

  constructor(private http: HttpClient) {}

  getMyBusiness(): Observable<BusinessReturnDTO> {
    return this.http.get<BusinessReturnDTO>(this.baseUrl, {
      withCredentials: true
    });
  }

  updateMyBusiness(input: BusinessUpdateInputDTO): Observable<BusinessReturnDTO> {
    return this.http.put<BusinessReturnDTO>(this.baseUrl, input, {
      withCredentials: true
    });
  }
}
