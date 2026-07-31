import { CropType, FarmerStatus } from './user.model';

export interface FarmPhoto {
  id: string;
  fileUrl: string;
  uploadedAt: string;
}

export interface FarmerResponse {
  id: string;
  fullName: string;
  email: string;
  nationalId: string;
  phone: string;
  farmSizeAcres: number;
  cropType: CropType;
  county: string;
  location: string;
  gpsLatitude: number;
  gpsLongitude: number;
  cooperativeName: string;
  status: FarmerStatus;
  photos: FarmPhoto[];
  registeredAt: string;
}