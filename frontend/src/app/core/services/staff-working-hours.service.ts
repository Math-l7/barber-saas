import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
	StaffWorkingHoursReturnDTO,
	StaffWorkingHoursUpdateDTO
} from '../../interfaces/staff/staff-working-hours.models';

@Injectable({
	providedIn: 'root'
})
export class StaffWorkingHoursService {
	private readonly baseUrl = '/api/staff-working-hours';

	constructor(private http: HttpClient) {}

	getStaffWorkingHours(staffId: string): Observable<StaffWorkingHoursReturnDTO[]> {
		return this.http.get<StaffWorkingHoursReturnDTO[]>(`${this.baseUrl}/${staffId}`, {
			withCredentials: true
		});
	}

	updateStaffWorkingHours(
		staffId: string,
		input: StaffWorkingHoursUpdateDTO
	): Observable<StaffWorkingHoursReturnDTO> {
		return this.http.put<StaffWorkingHoursReturnDTO>(`${this.baseUrl}/${staffId}`, input, {
			withCredentials: true
		});
	}
}