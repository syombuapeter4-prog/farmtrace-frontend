import { FarmerResponse } from '../models/farmer.model';

// TEMPORARY - SHARED MOCK FARMER DATA (remove entirely once backend is ready)
export const mockFarmers: FarmerResponse[] = [];

export const mockCooperativeNames: Record<string, string> = {
  '11111111-1111-1111-1111-111111111111': 'Kiambu Tea Growers Cooperative',
  '22222222-2222-2222-2222-222222222222': 'Nyeri Coffee Farmers Union',
  '33333333-3333-3333-3333-333333333333': 'Kericho Tea Growers Cooperative'
};

export function addMockFarmer(farmer: FarmerResponse): void {
  mockFarmers.push(farmer);
}
// END TEMPORARY SHARED MOCK DATA