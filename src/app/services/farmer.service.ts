import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { FarmerResponse } from '../models/farmer.model';
import { mockFarmers } from './mock-data';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class FarmerService {
  private readonly baseUrl = `${environment.apiUrl}/farmer`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  // TEMPORARY - MOCK PROFILE (restore real http.get once backend is ready)
  getProfile(): Observable<FarmerResponse> {
    const currentEmail = this.auth.currentUser()?.email;
    const farmer = mockFarmers.find(f => f.email.toLowerCase() === currentEmail?.toLowerCase());
    if (!farmer) {
      return throwError(() => new Error('Profile not found')).pipe(delay(300));
    }
    return of(farmer).pipe(delay(500));
  }
  // END TEMPORARY MOCK PROFILE

  acknowledgeNotification(): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/notification/acknowledge`, {});
  }
}