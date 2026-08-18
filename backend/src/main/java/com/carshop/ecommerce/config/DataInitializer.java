package com.carshop.ecommerce.config;

import com.carshop.ecommerce.entity.Category;
import com.carshop.ecommerce.entity.Product;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.repository.CategoryRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import com.carshop.ecommerce.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           CategoryRepository categoryRepository,
                           ProductRepository productRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        initUsers();
        initCategoriesAndProducts();
    }

    private void initUsers() {
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User(
                    null,
                    "admin",
                    "admin@carshop.io",
                    passwordEncoder.encode("admin123"),
                    "Shop Administrator",
                    Role.ROLE_ADMIN
            );
            userRepository.save(admin);
        }

        if (!userRepository.existsByUsername("customer")) {
            User customer = new User(
                    null,
                    "customer",
                    "customer@carshop.io",
                    passwordEncoder.encode("customer123"),
                    "Alex Driver",
                    Role.ROLE_CUSTOMER
            );
            userRepository.save(customer);
        }
    }

    private void initCategoriesAndProducts() {
        if (categoryRepository.count() > 0) {
            return;
        }

        Category vehicles = new Category(null, "Vehicles", "High-performance sports cars and luxury vehicles", "car");
        Category performance = new Category(null, "Performance Parts", "Exhaust systems, turbochargers, and ECU tunes", "zap");
        Category wheels = new Category(null, "Wheels & Tires", "Forged lightweight alloy wheels and track-ready tires", "disc");
        Category electronics = new Category(null, "Interior & Electronics", "Digital dashboards, bucket seats, and telemetry displays", "cpu");
        Category maintenance = new Category(null, "Maintenance & Fluids", "Synthetic oils, ceramic coatings, and high-temp brake fluids", "tool");

        List<Category> savedCategories = categoryRepository.saveAll(Arrays.asList(vehicles, performance, wheels, electronics, maintenance));

        Category catVehicles = savedCategories.get(0);
        Category catPerf = savedCategories.get(1);
        Category catWheels = savedCategories.get(2);
        Category catElectronics = savedCategories.get(3);
        Category catMaint = savedCategories.get(4);

        List<Product> products = Arrays.asList(
                new Product(null, "Porsche 911 GT3 RS", "Porsche", 2024, catVehicles,
                        new BigDecimal("223800.00"), 2, "CAR-P911-GT3RS",
                        "Naturally aspirated 4.0-liter flat-six engine delivering 518 hp, central radiator concept, and active aerodynamics with DRS.",
                        "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80",
                        true, "Engine: 4.0L Boxer 6 | Power: 518 HP | 0-60 mph: 3.0s | Top Speed: 184 mph | Transmission: 7-Speed PDK"),

                new Product(null, "BMW M4 Competition Coupe", "BMW M", 2024, catVehicles,
                        new BigDecimal("82200.00"), 4, "CAR-BMW-M4COMP",
                        "M TwinPower Turbo 3.0-liter inline 6-cylinder engine producing 503 hp with rear-wheel drive agility and track package.",
                        "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
                        true, "Engine: 3.0L Twin-Turbo I6 | Power: 503 HP | 0-60 mph: 3.8s | Top Speed: 180 mph | M Drive Professional"),

                new Product(null, "Ford Mustang Dark Horse", "Ford Performance", 2024, catVehicles,
                        new BigDecimal("60865.00"), 5, "CAR-FORD-MDH24",
                        "5.0L Coyote V8 engine pumping out 500 horsepower paired with a Tremec 6-speed manual and MagneRide damping system.",
                        "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80",
                        false, "Engine: 5.0L Gen-4 Coyote V8 | Power: 500 HP | Torque: 418 lb-ft | Brembo 6-Piston Brakes"),

                new Product(null, "Brembo GT Carbon Ceramic Brake Kit", "Brembo", null, catPerf,
                        new BigDecimal("14500.00"), 6, "PRT-BRM-CCM400",
                        "Front 400mm cross-drilled carbon-ceramic discs with 6-piston monobloc calipers for fade-free track stopping power.",
                        "https://images.unsplash.com/photo-1600705722908-bab1e61c0b4d?auto=format&fit=crop&w=800&q=80",
                        true, "Diameter: 400x38mm | Caliper: 6-Piston Monobloc | Material: Carbon-Ceramic Matrix | Fitment: Multi-Vehicle"),

                new Product(null, "Akrapovič Titanium Evolution Exhaust", "Akrapovič", null, catPerf,
                        new BigDecimal("6850.00"), 8, "PRT-AKR-EVOTIT",
                        "Full lightweight titanium exhaust system with integrated valve control, carbon fiber tips, and +15.2 hp dyno-verified gain.",
                        "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80",
                        false, "Material: Grade 5 Titanium | Weight Reduction: -9.8 kg | Sound Level: Dual-mode switchable valves"),

                new Product(null, "BBS FI-R Monobloc Forged Wheels (Set of 4)", "BBS", null, catWheels,
                        new BigDecimal("9200.00"), 3, "WHL-BBS-FIR20",
                        "Aerospace-grade ultra-lightweight forged aluminum with cutout spokes for minimal unsprung weight (7.9 kg per wheel).",
                        "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
                        true, "Size: 20x9.5 Front / 20x11.5 Rear | Bolt Pattern: 5x112 / 5x130 | Finish: Satin Platinum"),

                new Product(null, "Michelin Pilot Sport Cup 2 R Tires (Set)", "Michelin", null, catWheels,
                        new BigDecimal("2150.00"), 12, "WHL-MCH-PSC2R",
                        "Street-legal semi-slick competition tires featuring motorsport rubber compound for ultra-high cornering grip.",
                        "https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=800&q=80",
                        false, "Treadwear: 140 | Traction: AA | Temperature: A | Front: 265/35R20 | Rear: 325/30R21"),

                new Product(null, "Recaro Podium Carbon Fiber Bucket Seat", "Recaro", null, catElectronics,
                        new BigDecimal("3400.00"), 7, "INT-REC-PODCF",
                        "FIA-homologated carbon-fiber reinforced plastic shell with breathable Alcantara cushions and 6-point harness slots.",
                        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
                        false, "Weight: 4.3 kg | Certification: FIA 8855-1999 | Shell: Carbon-Kevlar | Material: Alcantara/Leather"),

                new Product(null, "Motul 300V Motorsport Synthetic Engine Oil 5W-40 (5L)", "Motul", null, catMaint,
                        new BigDecimal("89.99"), 45, "MNT-MOT-300V5L",
                        "Ester Core technology 100% synthetic racing lubricant formulated for high revving engines under extreme thermal stress.",
                        "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80",
                        false, "Viscosity: 5W-40 | Volume: 5 Liters | Formulation: 100% Synthetic ESTER Core | Usage: Track & Road")
        );

        productRepository.saveAll(products);
    }
}
