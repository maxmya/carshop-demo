package com.carshop.ecommerce.config;

import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.repository.MaintenanceServiceTypeRepository;
import com.carshop.ecommerce.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DataInitializerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private MaintenanceServiceTypeRepository serviceTypeRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private DataInitializer dataInitializer;

    @Test
    void run_ProvisionsConfiguredAdmin_WhenConfigured() {
        ReflectionTestUtils.setField(dataInitializer, "configuredAdminUsername", "superadmin");
        ReflectionTestUtils.setField(dataInitializer, "configuredAdminPassword", "superpass");
        ReflectionTestUtils.setField(dataInitializer, "configuredAdminEmail", "admin@test.com");
        ReflectionTestUtils.setField(dataInitializer, "configuredAdminFullName", "Super Administrator");

        when(userRepository.existsByUsername("superadmin")).thenReturn(false);
        when(passwordEncoder.encode("superpass")).thenReturn("encoded");
        when(serviceTypeRepository.existsByName(anyString())).thenReturn(false);

        dataInitializer.run();

        verify(userRepository).save(any(User.class));
        verify(serviceTypeRepository, atLeastOnce()).save(any());
    }

    @Test
    void run_SkipsAdmin_WhenNotConfigured() {
        ReflectionTestUtils.setField(dataInitializer, "configuredAdminUsername", "");
        ReflectionTestUtils.setField(dataInitializer, "configuredAdminPassword", "");

        when(serviceTypeRepository.existsByName(anyString())).thenReturn(true);

        dataInitializer.run();

        verify(userRepository, never()).save(any(User.class));
    }
}
