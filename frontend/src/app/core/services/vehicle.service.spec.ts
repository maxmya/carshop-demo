import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { VehicleService } from './vehicle.service';
import { Vehicle, VehicleRequest } from '../models/vehicle.model';

describe('VehicleService', () => {
  let service: VehicleService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        VehicleService
      ]
    });
    service = TestBed.inject(VehicleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch customer vehicles', () => {
    const mockVehicles: Vehicle[] = [
      { id: 1, customerId: 2, make: 'Toyota', model: 'Corolla', modelYear: 2022, currentMileage: 50000 }
    ];

    service.getMyVehicles().subscribe(res => {
      expect(res.data.length).toBe(1);
      expect(res.data[0].make).toBe('Toyota');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/vehicles');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, message: 'Vehicles fetched', data: mockVehicles });
  });
});
