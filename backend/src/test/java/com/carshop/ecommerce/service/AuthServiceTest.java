package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.AuthRequest;
import com.carshop.ecommerce.dto.AuthResponse;
import com.carshop.ecommerce.dto.RegisterRequest;
import com.carshop.ecommerce.dto.UserDto;
import com.carshop.ecommerce.dto.VendorRegisterRequest;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.entity.Vendor;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.repository.VendorRepository;
import org.mockito.ArgumentCaptor;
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
import static org.mockito.ArgumentMatchers.anyString;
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

    @Mock
    private VendorRepository vendorRepository;

    @Mock
    private VendorService vendorService;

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
    void registerCustomer_PaddedExistingUsername_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setUsername("  admin ");
        req.setEmail("other@test.com");
        req.setPassword("pass123");

        when(userRepository.existsByUsername("admin")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.registerCustomer(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerCustomer_BlankUsername_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setUsername("   ");
        req.setEmail("blank@test.com");
        req.setPassword("pass123");

        assertThrows(BadRequestException.class, () -> authService.registerCustomer(req));
        verify(userRepository, never()).existsByUsername(anyString());
    }

    @Test
    void registerCustomer_SelfAssignedVendorRole_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest();
        req.setUsername("sneaky");
        req.setEmail("sneaky@test.com");
        req.setPassword("pass123");
        req.setRole("ROLE_VENDOR");

        assertThrows(BadRequestException.class, () -> authService.registerCustomer(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerCustomer_SelfAssignedAdminRole_CreatesCustomer() {
        RegisterRequest req = new RegisterRequest();
        req.setUsername("sneaky");
        req.setEmail("sneaky@test.com");
        req.setPassword("pass123");
        req.setRole("ROLE_ADMIN");

        when(passwordEncoder.encode("pass123")).thenReturn("encoded");
        when(jwtUtils.generateToken("sneaky", "ROLE_CUSTOMER")).thenReturn("token");

        AuthResponse res = authService.registerCustomer(req);

        assertEquals("ROLE_CUSTOMER", res.getRole());
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertEquals(Role.ROLE_CUSTOMER, userCaptor.getValue().getRole());
    }

    private VendorRegisterRequest vendorRequest() {
        VendorRegisterRequest req = new VendorRegisterRequest();
        req.setUsername("partsco");
        req.setEmail("parts@shop.com");
        req.setPassword("pass123");
        req.setFullName("Parts Owner");
        req.setPhone("01011112222");
        req.setStoreName(" Cairo Parts ");
        req.setStoreNameAr("قطع القاهرة");
        req.setDescription("Genuine parts");
        return req;
    }

    @Test
    void registerVendor_CreatesPendingVendorAndReturnsVendorToken() {
        VendorRegisterRequest req = vendorRequest();

        when(userRepository.existsByUsername("partsco")).thenReturn(false);
        when(userRepository.existsByEmail("parts@shop.com")).thenReturn(false);
        when(passwordEncoder.encode("pass123")).thenReturn("encoded");
        when(vendorService.generateUniqueSlug("Cairo Parts")).thenReturn("cairo-parts-2");
        when(jwtUtils.generateToken("partsco", "ROLE_VENDOR")).thenReturn("vendor.token");

        AuthResponse res = authService.registerVendor(req);

        assertEquals("vendor.token", res.getToken());
        assertEquals("ROLE_VENDOR", res.getRole());
        assertEquals("PENDING", res.getVendorStatus());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertEquals(Role.ROLE_VENDOR, userCaptor.getValue().getRole());
        assertEquals("encoded", userCaptor.getValue().getPassword());

        ArgumentCaptor<Vendor> vendorCaptor = ArgumentCaptor.forClass(Vendor.class);
        verify(vendorRepository).save(vendorCaptor.capture());
        Vendor saved = vendorCaptor.getValue();
        assertEquals(VendorStatus.PENDING, saved.getStatus());
        assertEquals("cairo-parts-2", saved.getSlug());
        assertEquals("Cairo Parts", saved.getStoreName());
        assertEquals("قطع القاهرة", saved.getStoreNameAr());
        assertEquals("Genuine parts", saved.getDescription());
        assertSame(userCaptor.getValue(), saved.getUser());
    }

    @Test
    void registerVendor_DuplicateUsername_ThrowsBadRequest() {
        when(userRepository.existsByUsername("partsco")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.registerVendor(vendorRequest()));
        verify(vendorRepository, never()).save(any(Vendor.class));
    }

    @Test
    void registerVendor_DuplicateEmail_ThrowsBadRequest() {
        when(userRepository.existsByUsername("partsco")).thenReturn(false);
        when(userRepository.existsByEmail("parts@shop.com")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.registerVendor(vendorRequest()));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void getCurrentUser_Vendor_IncludesVendorProfile() {
        User vendorUser = new User("partsco", "parts@shop.com", "encoded", "Parts Owner", Role.ROLE_VENDOR);
        vendorUser.setId(7L);
        Vendor vendor = new Vendor();
        vendor.setId(3L);
        vendor.setUser(vendorUser);
        vendor.setStoreName("Cairo Parts");
        vendor.setSlug("cairo-parts");
        vendor.setStatus(VendorStatus.PENDING);

        when(userRepository.findByUsername("partsco")).thenReturn(Optional.of(vendorUser));
        when(vendorRepository.findByUserId(7L)).thenReturn(Optional.of(vendor));

        UserDto dto = authService.getCurrentUser("partsco");

        assertNotNull(dto.getVendor());
        assertEquals("PENDING", dto.getVendor().getStatus());
        assertEquals("cairo-parts", dto.getVendor().getSlug());
    }

    @Test
    void getCurrentUser_NonVendor_HasNoVendorProfile() {
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(sampleUser));

        UserDto dto = authService.getCurrentUser("admin");

        assertNull(dto.getVendor());
        verifyNoInteractions(vendorRepository);
    }

    @Test
    void login_Vendor_IncludesVendorStatus() {
        User vendorUser = new User("partsco", "parts@shop.com", "encoded", "Parts Owner", Role.ROLE_VENDOR);
        vendorUser.setId(7L);
        Vendor vendor = new Vendor();
        vendor.setStatus(VendorStatus.APPROVED);

        when(userRepository.findByUsername("partsco")).thenReturn(Optional.of(vendorUser));
        when(vendorRepository.findByUserId(7L)).thenReturn(Optional.of(vendor));
        when(jwtUtils.generateToken("partsco", "ROLE_VENDOR")).thenReturn("t");

        AuthResponse res = authService.login(new AuthRequest("partsco", "pass123"));

        assertEquals("ROLE_VENDOR", res.getRole());
        assertEquals("APPROVED", res.getVendorStatus());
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
