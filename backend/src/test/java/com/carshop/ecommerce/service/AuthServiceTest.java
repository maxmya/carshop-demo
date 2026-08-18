package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.AuthRequest;
import com.carshop.ecommerce.dto.AuthResponse;
import com.carshop.ecommerce.dto.RegisterRequest;
import com.carshop.ecommerce.dto.UserDto;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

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

    private User adminUser;

    @BeforeEach
    void setUp() {
        adminUser = new User(1L, "admin", "admin@test.com", "encodedPass", "Admin User", Role.ROLE_ADMIN);
    }

    @Test
    void testLogin_Success() {
        AuthRequest request = new AuthRequest("admin", "password");
        UserDetailsImpl userDetails = new UserDetailsImpl(1L, "admin", "admin@test.com", "encodedPass", "Admin User", new SimpleGrantedAuthority("ROLE_ADMIN"));
        Authentication auth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(adminUser));
        when(jwtUtils.generateToken(any(UserDetailsImpl.class), eq("ROLE_ADMIN"))).thenReturn("mock-jwt-token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals("admin", response.getUsername());
        assertEquals("ROLE_ADMIN", response.getRole());
    }

    @Test
    void testRegister_Success() {
        RegisterRequest registerReq = new RegisterRequest("newuser", "new@test.com", "pass123", "New User", Role.ROLE_CUSTOMER);
        User savedUser = new User(2L, "newuser", "new@test.com", "encodedPass", "New User", Role.ROLE_CUSTOMER);

        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("new@test.com")).thenReturn(false);
        when(passwordEncoder.encode("pass123")).thenReturn("encodedPass");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(jwtUtils.generateToken(any(UserDetails.class), eq("ROLE_CUSTOMER"))).thenReturn("new-user-token");

        AuthResponse response = authService.register(registerReq);

        assertNotNull(response);
        assertEquals("new-user-token", response.getToken());
        assertEquals("newuser", response.getUsername());
        assertEquals("ROLE_CUSTOMER", response.getRole());
    }

    @Test
    void testRegister_DuplicateUsername() {
        RegisterRequest registerReq = new RegisterRequest("admin", "admin2@test.com", "pass123", "Admin Two", Role.ROLE_CUSTOMER);
        when(userRepository.existsByUsername("admin")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.register(registerReq));
    }

    @Test
    void testRegister_DuplicateEmail() {
        RegisterRequest registerReq = new RegisterRequest("user2", "admin@test.com", "pass123", "Admin Two", Role.ROLE_CUSTOMER);
        when(userRepository.existsByUsername("user2")).thenReturn(false);
        when(userRepository.existsByEmail("admin@test.com")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.register(registerReq));
    }

    @Test
    void testGetCurrentUser_Success() {
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(adminUser));

        UserDto userDto = authService.getCurrentUser("admin");

        assertNotNull(userDto);
        assertEquals("admin", userDto.getUsername());
        assertEquals(Role.ROLE_ADMIN, userDto.getRole());
    }

    @Test
    void testGetCurrentUser_NotFound() {
        when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> authService.getCurrentUser("ghost"));
    }
}
