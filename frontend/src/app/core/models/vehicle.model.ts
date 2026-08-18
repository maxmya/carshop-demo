export interface Vehicle {
  id: number;
  customerId: number;
  make: string;
  model: string;
  modelYear: number;
  currentMileage: number;
  plateNumber?: string;
  nickname?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VehicleRequest {
  make: string;
  model: string;
  modelYear: number;
  currentMileage: number;
  plateNumber?: string;
  nickname?: string;
}
