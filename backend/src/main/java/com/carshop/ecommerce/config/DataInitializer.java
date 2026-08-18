package com.carshop.ecommerce.config;

import com.carshop.ecommerce.entity.MaintenanceServiceType;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.repository.MaintenanceServiceTypeRepository;
import com.carshop.ecommerce.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final MaintenanceServiceTypeRepository serviceTypeRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username:}")
    private String configuredAdminUsername;

    @Value("${app.admin.password:}")
    private String configuredAdminPassword;

    @Value("${app.admin.email:admin@workshop.local}")
    private String configuredAdminEmail;

    @Value("${app.admin.fullname:Shop Administrator}")
    private String configuredAdminFullName;

    public DataInitializer(UserRepository userRepository,
                           MaintenanceServiceTypeRepository serviceTypeRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Provision initial administrator ONLY if explicitly configured via environment variables
        if (configuredAdminUsername != null && !configuredAdminUsername.trim().isEmpty() &&
            configuredAdminPassword != null && !configuredAdminPassword.trim().isEmpty()) {
            
            if (!userRepository.existsByUsername(configuredAdminUsername)) {
                User admin = new User(
                    configuredAdminUsername.trim(),
                    configuredAdminEmail.trim(),
                    passwordEncoder.encode(configuredAdminPassword.trim()),
                    configuredAdminFullName,
                    Role.ROLE_ADMIN
                );
                userRepository.save(admin);
                logger.info("Configured initial administrator account '{}' provisioned.", configuredAdminUsername);
            }
        }

        // 2. Provision essential standard maintenance service templates if not present
        initStandardServiceTypes();

        logger.info("System initialized clean with zero fake demo products or demo accounts.");
    }

    private void initStandardServiceTypes() {
        if (!serviceTypeRepository.existsByName("Engine Oil Change")) {
            serviceTypeRepository.save(new MaintenanceServiceType("Engine Oil Change", "تغيير زيت المحرك", 180, 10000));
        }
        if (!serviceTypeRepository.existsByName("Oil Filter Replacement")) {
            serviceTypeRepository.save(new MaintenanceServiceType("Oil Filter Replacement", "تغيير فلتر الزيت", 180, 10000));
        }
        if (!serviceTypeRepository.existsByName("Air Filter Replacement")) {
            serviceTypeRepository.save(new MaintenanceServiceType("Air Filter Replacement", "تغيير فلتر الهواء", 365, 20000));
        }
        if (!serviceTypeRepository.existsByName("Brake System Inspection")) {
            serviceTypeRepository.save(new MaintenanceServiceType("Brake System Inspection", "فحص دورة الفرامل وتيل الفرامل", 180, 15000));
        }
    }
}
