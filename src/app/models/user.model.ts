export type Role = 'ADMIN' | 'CLERK' | 'FARMER';
export type FarmerStatus = 'UNVERIFIED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type CropType = 'TEA' | 'COFFEE';

export interface AuthResponse {
  token: string;
  role: Role;
  status: FarmerStatus;
  forcePasswordChange: boolean;
  hasUnreadNotification: boolean;
}

export interface CurrentUser {
  email: string;
  role: Role;
  status: FarmerStatus;
  forcePasswordChange: boolean;
  hasUnreadNotification: boolean;
}