import { Routes } from '@angular/router';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { ChangePasswordComponent } from './components/auth/change-password/change-password.component';
import { FarmerDashboardLayoutComponent } from './components/farmer/dashboard-layout/dashboard-layout.component';
import { ProfileComponent } from './components/farmer/profile/profile.component';
import { FarmInformationComponent } from './components/farmer/farm-information/farm-information.component';
import { NotificationsComponent } from './components/farmer/notifications/notifications.component';
import { ClerkDashboardLayoutComponent } from './components/clerk/dashboard-layout/dashboard-layout.component';
import { PendingFarmersComponent } from './components/clerk/pending-farmers/pending-farmers.component';
import { AllFarmersComponent } from './components/clerk/all-farmers/all-farmers.component';
import { authGuard } from './guards/auth-guard';
import { roleGuard } from './guards/role-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [authGuard] },
  {
    path: 'farmer',
    component: FarmerDashboardLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'FARMER' },
    children: [
      { path: '', redirectTo: 'profile', pathMatch: 'full' },
      { path: 'profile', component: ProfileComponent },
      { path: 'farm-information', component: FarmInformationComponent },
      { path: 'notifications', component: NotificationsComponent }
    ]
  },
  {
    path: 'clerk',
    component: ClerkDashboardLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'CLERK' },
    children: [
      { path: '', redirectTo: 'pending-farmers', pathMatch: 'full' },
      { path: 'pending-farmers', component: PendingFarmersComponent },
      { path: 'all-farmers', component: AllFarmersComponent }
    ]
  },
  { path: '**', redirectTo: 'login' }
];