import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, tap, catchError } from 'rxjs';
import { ApiResponse } from '../models/api.model';
import { Category, Product, ProductRequest } from '../models/product.model';
import { ImageHelper } from '../utils/image-fallback';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api';

  private cachedProducts: Product[] = [];
  private cachedCategories: Category[] = [];

  // Default instant seed catalog for 0ms initial load
  private readonly defaultSeedProducts: Product[] = [
    {
      id: 1,
      name: 'Porsche 911 GT3 RS',
      brand: 'Porsche',
      modelYear: 2024,
      categoryId: 1,
      categoryName: 'Vehicles',
      price: 223800,
      stockQuantity: 2,
      sku: 'CAR-P911-GT3RS',
      description: 'Naturally aspirated 4.0-liter flat-six engine delivering 518 hp, central radiator concept, and active aerodynamics with DRS.',
      imageUrl: ImageHelper.VEHICLE_PORSCHE,
      featured: true,
      specifications: 'Engine: 4.0L Boxer 6 | Power: 518 HP | 0-60 mph: 3.0s | Top Speed: 184 mph | Transmission: 7-Speed PDK'
    },
    {
      id: 2,
      name: 'BMW M4 Competition Coupe',
      brand: 'BMW M',
      modelYear: 2024,
      categoryId: 1,
      categoryName: 'Vehicles',
      price: 82200,
      stockQuantity: 4,
      sku: 'CAR-BMW-M4COMP',
      description: 'M TwinPower Turbo 3.0-liter inline 6-cylinder engine producing 503 hp with rear-wheel drive agility and track package.',
      imageUrl: ImageHelper.VEHICLE_BMW,
      featured: true,
      specifications: 'Engine: 3.0L Twin-Turbo I6 | Power: 503 HP | 0-60 mph: 3.8s | Top Speed: 180 mph | M Drive Professional'
    },
    {
      id: 3,
      name: 'Ford Mustang Dark Horse',
      brand: 'Ford Performance',
      modelYear: 2024,
      categoryId: 1,
      categoryName: 'Vehicles',
      price: 60865,
      stockQuantity: 5,
      sku: 'CAR-FORD-MDH24',
      description: '5.0L Coyote V8 engine pumping out 500 horsepower paired with a Tremec 6-speed manual and MagneRide damping system.',
      imageUrl: ImageHelper.VEHICLE_MUSTANG,
      featured: false,
      specifications: 'Engine: 5.0L Gen-4 Coyote V8 | Power: 500 HP | Torque: 418 lb-ft | Brembo 6-Piston Brakes'
    },
    {
      id: 4,
      name: 'Brembo GT Carbon Ceramic Brake Kit',
      brand: 'Brembo',
      categoryId: 2,
      categoryName: 'Performance Parts',
      price: 14500,
      stockQuantity: 6,
      sku: 'PRT-BRM-CCM400',
      description: 'Front 400mm cross-drilled carbon-ceramic discs with 6-piston monobloc calipers for fade-free track stopping power.',
      imageUrl: ImageHelper.PART_BRAKES,
      featured: true,
      specifications: 'Diameter: 400x38mm | Caliper: 6-Piston Monobloc | Material: Carbon-Ceramic Matrix | Fitment: Multi-Vehicle'
    },
    {
      id: 5,
      name: 'Akrapovič Titanium Evolution Exhaust',
      brand: 'Akrapovič',
      categoryId: 2,
      categoryName: 'Performance Parts',
      price: 6850,
      stockQuantity: 8,
      sku: 'PRT-AKR-EVOTIT',
      description: 'Full lightweight titanium exhaust system with integrated valve control, carbon fiber tips, and +15.2 hp dyno-verified gain.',
      imageUrl: ImageHelper.PART_EXHAUST,
      featured: false,
      specifications: 'Material: Grade 5 Titanium | Weight Reduction: -9.8 kg | Sound Level: Dual-mode switchable valves'
    },
    {
      id: 6,
      name: 'BBS FI-R Monobloc Forged Wheels (Set of 4)',
      brand: 'BBS',
      categoryId: 3,
      categoryName: 'Wheels & Tires',
      price: 9200,
      stockQuantity: 3,
      sku: 'WHL-BBS-FIR20',
      description: 'Aerospace-grade ultra-lightweight forged aluminum with cutout spokes for minimal unsprung weight (7.9 kg per wheel).',
      imageUrl: ImageHelper.PART_WHEELS,
      featured: true,
      specifications: 'Size: 20x9.5 Front / 20x11.5 Rear | Bolt Pattern: 5x112 / 5x130 | Finish: Satin Platinum'
    },
    {
      id: 7,
      name: 'Michelin Pilot Sport Cup 2 R Tires (Set)',
      brand: 'Michelin',
      categoryId: 3,
      categoryName: 'Wheels & Tires',
      price: 2150,
      stockQuantity: 12,
      sku: 'WHL-MCH-PSC2R',
      description: 'Street-legal semi-slick competition tires featuring motorsport rubber compound for ultra-high cornering grip.',
      imageUrl: ImageHelper.PART_TIRES,
      featured: false,
      specifications: 'Treadwear: 140 | Traction: AA | Temperature: A | Front: 265/35R20 | Rear: 325/30R21'
    },
    {
      id: 8,
      name: 'Recaro Podium Carbon Fiber Bucket Seat',
      brand: 'Recaro',
      categoryId: 4,
      categoryName: 'Interior & Electronics',
      price: 3400,
      stockQuantity: 7,
      sku: 'INT-REC-PODCF',
      description: 'FIA-homologated carbon-fiber reinforced plastic shell with breathable Alcantara cushions and 6-point harness slots.',
      imageUrl: ImageHelper.PART_SEAT,
      featured: false,
      specifications: 'Weight: 4.3 kg | Certification: FIA 8855-1999 | Shell: Carbon-Kevlar | Material: Alcantara/Leather'
    },
    {
      id: 9,
      name: 'Motul 300V Motorsport Synthetic Engine Oil 5W-40 (5L)',
      brand: 'Motul',
      categoryId: 5,
      categoryName: 'Maintenance & Fluids',
      price: 89.99,
      stockQuantity: 45,
      sku: 'MNT-MOT-300V5L',
      description: 'Ester Core technology 100% synthetic racing lubricant formulated for high revving engines under extreme thermal stress.',
      imageUrl: ImageHelper.PART_OIL,
      featured: false,
      specifications: 'Viscosity: 5W-40 | Volume: 5 Liters | Formulation: 100% Synthetic ESTER Core | Usage: Track & Road'
    }
  ];

  private readonly defaultSeedCategories: Category[] = [
    { id: 1, name: 'Vehicles', description: 'Complete automobiles and sports cars', icon: 'car' },
    { id: 2, name: 'Performance Parts', description: 'Exhausts, turbos, and ECU tuning', icon: 'zap' },
    { id: 3, name: 'Wheels & Tires', description: 'Forged lightweight wheels and track tires', icon: 'disc' },
    { id: 4, name: 'Interior & Electronics', description: 'Digital cockpits, racing seats, and telemetry', icon: 'cpu' },
    { id: 5, name: 'Maintenance & Fluids', description: 'Synthetic oils, ceramic coatings, and brake fluids', icon: 'tool' }
  ];

  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.http.get<ApiResponse<Category[]>>(`${this.apiUrl}/categories`).pipe(
      tap(res => {
        if (res.success && res.data && res.data.length > 0) {
          this.cachedCategories = res.data;
        }
      }),
      catchError(() => {
        return of({
          success: true,
          message: 'Local Cache',
          data: this.cachedCategories.length > 0 ? this.cachedCategories : this.defaultSeedCategories,
          timestamp: new Date().toISOString()
        });
      })
    );
  }

  getCategoryById(id: number): Observable<ApiResponse<Category>> {
    return this.http.get<ApiResponse<Category>>(`${this.apiUrl}/categories/${id}`);
  }

  createCategory(category: Partial<Category>): Observable<ApiResponse<Category>> {
    return this.http.post<ApiResponse<Category>>(`${this.apiUrl}/categories`, category);
  }

  getAllProducts(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products`).pipe(
      tap(res => {
        if (res.success && res.data) {
          // Normalize fallback images if needed
          const normalized = res.data.map(p => ({
            ...p,
            imageUrl: (p.imageUrl && p.imageUrl.startsWith('data:image'))
              ? p.imageUrl
              : (p.imageUrl || ImageHelper.getFallbackImage(p.sku, p.categoryName))
          }));
          this.cachedProducts = normalized;
        }
      }),
      catchError(() => {
        return of({
          success: true,
          message: 'Local Fallback',
          data: this.cachedProducts.length > 0 ? this.cachedProducts : this.defaultSeedProducts,
          timestamp: new Date().toISOString()
        });
      })
    );
  }

  getProductById(id: number): Observable<ApiResponse<Product>> {
    return this.http.get<ApiResponse<Product>>(`${this.apiUrl}/products/${id}`);
  }

  getFeaturedProducts(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products/featured`);
  }

  getProductsByCategory(categoryId: number): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products/category/${categoryId}`);
  }

  searchProducts(query: string): Observable<ApiResponse<Product[]>> {
    const params = new HttpParams().set('q', query);
    return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/products/search`, { params });
  }

  createProduct(product: ProductRequest): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(`${this.apiUrl}/products`, product);
  }

  updateProduct(id: number, product: ProductRequest): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/products/${id}`, product);
  }

  updateStock(id: number, quantity: number): Observable<ApiResponse<Product>> {
    return this.http.patch<ApiResponse<Product>>(`${this.apiUrl}/products/${id}/stock`, { quantity });
  }

  deleteProduct(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/products/${id}`);
  }
}
