import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthResponse, CurrentUser, Role } from '../models/user.model';
import { FarmerResponse, FarmPhoto } from '../models/farmer.model';
import { addMockFarmer, mockCooperativeNames, mockFarmers } from './mock-data';

const TOKEN_KEY = 'farmtrace_token';
const USER_KEY = 'farmtrace_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;
  currentUser = signal<CurrentUser | null>(this.loadUser());

  constructor(private http: HttpClient, private router: Router) {}

  register(formData: FormData): Observable<{ message: string }> {
    const cooperativeId = formData.get('cooperativeId') as string;
    const customCooperativeName = formData.get('customCooperativeName') as string;
    const cooperativeName = cooperativeId === 'OTHER'
      ? customCooperativeName
      : (mockCooperativeNames[cooperativeId] ?? 'Unknown Cooperative');

    // TEMPORARY - parse photo data URLs sent from the register form
    const photoDataUrlsRaw = formData.get('photoDataUrls') as string | null;
    const photoDataUrls: string[] = photoDataUrlsRaw ? JSON.parse(photoDataUrlsRaw) : [];
    const photos: FarmPhoto[] = photoDataUrls.map((dataUrl, index) => ({
      id: 'photo-' + Date.now() + '-' + index,
      fileUrl: dataUrl,
      uploadedAt: new Date().toISOString()
    }));

    const newFarmer: FarmerResponse = {
      id: 'farmer-' + Date.now(),
      fullName: formData.get('fullName') as string,
      email: formData.get('email') as string,
      nationalId: formData.get('nationalId') as string,
      phone: formData.get('phone') as string,
      farmSizeAcres: Number(formData.get('farmSizeAcres')),
      cropType: formData.get('cropType') as any,
      county: formData.get('county') as string,
      location: formData.get('location') as string,
      gpsLatitude: Number(formData.get('gpsLatitude')),
      gpsLongitude: Number(formData.get('gpsLongitude')),
      cooperativeName: cooperativeName,
      status: 'PENDING',
      photos: photos,
      registeredAt: new Date().toISOString()
    };
    addMockFarmer(newFarmer);
    return of({ message: 'Registration successful! Check your email to verify your account.' }).pipe(delay(600));
  }

  login(email: string, password: string, mockRole?: string): Observable<AuthResponse> {
    if (mockRole === 'CLERK') {
      const fakeResponse: AuthResponse = {
        token: 'mock-token-' + Date.now(),
        role: 'CLERK',
        status: 'APPROVED',
        forcePasswordChange: false,
        hasUnreadNotification: false
      };
      return of(fakeResponse).pipe(
        delay(500),
        tap(res => this.setSession(email, res))
      );
    }

    const farmer = mockFarmers.find(f => f.email.toLowerCase() === email.toLowerCase());

    if (!farmer) {
      return throwError(() => ({ error: { message: 'No account found with this email.' } })).pipe(delay(500));
    }
    if (farmer.status === 'PENDING') {
      return throwError(() => ({ error: { message: 'Your registration is pending clerk approval.' } })).pipe(delay(500));
    }
    if (farmer.status === 'REJECTED') {
      return throwError(() => ({ error: { message: 'Your registration was rejected. Please contact your cooperative.' } })).pipe(delay(500));
    }

    const fakeResponse: AuthResponse = {
      token: 'mock-token-' + Date.now(),
      role: 'FARMER',
      status: farmer.status,
      forcePasswordChange: false,
      hasUnreadNotification: false
    };
    return of(fakeResponse).pipe(
      delay(500),
      tap(res => this.setSession(email, res))
    );
  }

  verifyEmail(token: string): Observable<{ message: string }> {
    return this.http.get<{ message: string }>(`${this.baseUrl}/verify-email`, { params: { token } });
  }

  changePassword(currentPassword: string, newPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/change-password`, { currentPassword, newPassword }).pipe(
      tap(() => {
        const user = this.currentUser();
        if (user) {
          this.persistUser({ ...user, forcePasswordChange: false });
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): Role | null {
    return this.currentUser()?.role ?? null;
  }

  acknowledgeNotificationLocally(): void {
    const user = this.currentUser();
    if (user) {
      this.persistUser({ ...user, hasUnreadNotification: false });
    }
  }

  private setSession(email: string, res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    this.persistUser({
      email,
      role: res.role,
      status: res.status,
      forcePasswordChange: res.forcePasswordChange,
      hasUnreadNotification: res.hasUnreadNotification
    });
  }

  private persistUser(user: CurrentUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUser.set(user);
  }

  private loadUser(): CurrentUser | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }
}