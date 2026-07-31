import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { FarmerResponse } from '../models/farmer.model';
import { mockFarmers } from './mock-data';

@Injectable({ providedIn: 'root' })
export class ClerkService {
  private readonly baseUrl = `${environment.apiUrl}/clerk`;

  constructor(private http: HttpClient) {}

  // TEMPORARY - MOCK METHODS (restore real http versions once backend is ready)
  getPendingFarmers(): Observable<FarmerResponse[]> {
    const pending = mockFarmers.filter(f => f.status === 'PENDING');
    return of(pending).pipe(delay(500));
  }

  getAllFarmers(): Observable<FarmerResponse[]> {
    return of([...mockFarmers]).pipe(delay(500));
  }

  approveFarmer(id: string): Observable<{ message: string }> {
    const farmer = mockFarmers.find(f => f.id === id);
    if (farmer) farmer.status = 'APPROVED';
    return of({ message: 'Farmer approved.' }).pipe(delay(300));
  }

  rejectFarmer(id: string, reason: string): Observable<{ message: string }> {
    const farmer = mockFarmers.find(f => f.id === id);
    if (farmer) farmer.status = 'REJECTED';
    return of({ message: 'Farmer rejected.' }).pipe(delay(300));
  }
  // END TEMPORARY MOCK METHODS
}