 // src/app/models/models.ts

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  role: string;
  status: string;
  forcePasswordChange: boolean;
  hasUnreadNotification: boolean;
}

export interface FarmerResponse {
  id: string;
  fullName: string;
  nationalId: string;
  phone: string;
  farmSizeAcres: number;
  cropType: string;
  county: string;
  location: string;
  gpsLatitude: number;
  gpsLongitude: number;
  cooperativeName: string;
  status: string;
  registeredAt: string;
  photos: string[];
}

export interface CooperativeResponse {
  id: string;
  name: string;
  region: string;
}

export interface RegisterRequest {
  fullName: string;
  nationalId: string;
  email: string;
  password: string;
  phone: string;
  farmSizeAcres: number;
  cropType: string;
  county: string;
  location: string;
  cooperativeId: string;
  gpsLatitude: number;
  gpsLongitude: number;
}

export interface ApiResponse {
  message: string;
}
