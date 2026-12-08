import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LoginRequest, UserReturn } from '../../interfaces/auth/auth.models'; 
import { BusinessReturnDTO } from '../../interfaces/business/business.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = '/api/user';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<UserReturn> {
    return this.http.post<void>(`${this.apiUrl}/login`, credentials, {
      withCredentials: true 
    }).pipe(
      switchMap(() => this.getMe()),
      tap(() => {
        this.isAuthenticatedSubject.next(true);
      })
    );
  }

  getMe(): Observable<UserReturn> {
    return this.http.get<UserReturn>(`${this.apiUrl}/me`, {
      withCredentials: true 
    });
  }

  getCurrentBusiness(): Observable<BusinessReturnDTO> {
    return this.http.get<BusinessReturnDTO>(`/api/business/me`, {
      withCredentials: true
    });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/logout`, {}, {
      withCredentials: true 
    }).pipe(
      tap(() => {
        this.isAuthenticatedSubject.next(false);
        this.router.navigate(['/login']);
      })
    );
  }

  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }
} 