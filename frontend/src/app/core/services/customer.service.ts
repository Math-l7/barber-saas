import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
	CustomerInput,
	CustomerReturnDTO,
	CustomerUpdateDTO
} from '../../interfaces/customer/customer.models';

@Injectable({
	providedIn: 'root'
})
export class CustomerService {
	private readonly baseUrl = '/api/customers';

	constructor(private http: HttpClient) {}

	createCustomer(input: CustomerInput, businessId: string): Observable<CustomerReturnDTO> {
		return this.http.post<CustomerReturnDTO>(
			`${this.baseUrl}/${businessId}`,
			input,
			{ withCredentials: true }
		);
	}

	getCustomersByBusiness(): Observable<CustomerReturnDTO[]> {
		return this.http.get<CustomerReturnDTO[]>(
			`${this.baseUrl}/business`,
			{ withCredentials: true }
		);
	}

	getCustomerById(customerId: string): Observable<CustomerReturnDTO> {
		return this.http.get<CustomerReturnDTO>(
			`${this.baseUrl}/${customerId}`,
			{ withCredentials: true }
		);
	}

	updateCustomer(customerId: string, input: CustomerUpdateDTO): Observable<CustomerReturnDTO> {
		return this.http.put<CustomerReturnDTO>(
			`${this.baseUrl}/${customerId}`,
			input,
			{ withCredentials: true }
		);
	}

	deleteCustomer(customerId: string): Observable<void> {
		return this.http.delete<void>(
			`${this.baseUrl}/${customerId}`,
			{ withCredentials: true }
		);
	}
}
