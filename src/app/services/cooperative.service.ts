import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Cooperative } from '../models/cooperative.model';

@Injectable({ providedIn: 'root' })
export class CooperativeService {
  private readonly baseUrl = `${environment.apiUrl}/cooperatives`;

  constructor(private http: HttpClient) {}

  // TEMPORARY - MOCK COOPERATIVES (restore real http.get once backend is ready)
  getAll(): Observable<Cooperative[]> {
    const fakeCooperatives: Cooperative[] = [
      { id: '11111111-1111-1111-1111-111111111111', name: 'Kiambu Tea Growers Cooperative', region: 'Kiambu' },
      { id: '22222222-2222-2222-2222-222222222222', name: 'Nyeri Coffee Farmers Union', region: 'Nyeri' },
      { id: '33333333-3333-3333-3333-333333333333', name: 'Kericho Tea Growers Cooperative', region: 'Kericho' }
    ];
    return of(fakeCooperatives).pipe(delay(300));
  }
  // END TEMPORARY MOCK
}