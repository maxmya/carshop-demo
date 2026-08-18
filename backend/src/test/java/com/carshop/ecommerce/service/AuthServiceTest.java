package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.AuthRequest;
import com.carshop.ecommerce.dto.AuthResponse;
import com.carshop.ecommerce.dto.RegisterRequest;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.security.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtUtils jwtUtils;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User("admin", "admin@carshop.io", "encodedPass", "Shop Admin", Role.ROLE_ADMIN);
        sampleUser.setId(1L);
    }

    @Test
    void login_Success() {
        AuthRequest req = new AuthRequest("admin", "password123");

        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(sampleUser));
        when(jwtUtils.generateToken("admin", "ROLE_ADMIN")).thenReturn("mock.jwt.token");

        AuthResponse res = authService.login(req);

        assertNotNull(res);
        assertEquals("mock.jwt.token", res.getToken());
        assertEquals("admin", res.getUsername());
        assertEquals("ROLE_ADMIN", res.getRole());
    }

    @Test
    void login_InvalidCredentials_ThrowsUnauthorized() {
        AuthRequest req = new AuthRequest("admin", "wrongPass");

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
            .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(UnauthorizedException.class, () -> authService.login(req));
    }

    @Test
    void registerCustomer_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setUsername("newcust");
        req.setEmail("cust@test.com");
        req.setPassword("pass123");
        req.setFullName("New Customer");
        req.setPhone("01099887766");

        when(userRepository.existsByUsername("newcust")).thenReturn(false);
        when(userRepository.existsByEmail("cust@test.com")).thenReturn(false);
        when(passwordEncoder.encode("pass123")).thenReturn("encoded");
        when(jwtUtils.generateToken("newcust", "ROLE_CUSTOMER")).thenReturn("token");

        AuthResponse res = authService.registerCustomer(req);

        assertNotNull(res);
        assertEquals("ROLE_CUSTOMER", res.getRole());
        verify(userRepository).save(any(User.class));
    }

    @Test
    void bootstrapInitialAdmin_SuccessWhenNoAdminsExist() {
        RegisterRequest req = new RegisterRequest();
        req.setUsername("superadmin");
        req.setEmail("super@shop.com");
        req.setPassword("masterpass");
        req.setFullName("Super Admin");

        when(userRepository.findByRole(Role.ROLE_ADMIN)).thenReturn(List.of());
        when(userRepository.existsByUsername("superadmin")).thenReturn(false);
        when(passwordEncoder.encode("masterpass")).thenReturn("encoded");
        when(jwtUtils.generateToken("superadmin", "ROLE_ADMIN")).thenReturn("admintoken");

        AuthResponse res = authService.bootstrapInitialAdmin(req);

        assertNotNull(res);
        assertEquals("ROLE_ADMIN", res.getRole());
    }

    @Test
    void bootstrapInitialAdmin_FailsWhenAdminAlreadyExists() {
        RegisterRequest req = new RegisterRequest();
        req.setUsername("superadmin");
        req.setEmail("super@shop.com");
        req.setPassword("masterpass");

        when(userRepository.findByRole(Role.ROLE_ADMIN)).thenReturn(List.of(sampleUser));

        assertThrows(BadRequestException.class, () -> authService.bootstrapInitialAdmin(req));
    }
}
