package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.AuthRequest;
import com.carshop.ecommerce.dto.AuthResponse;
import com.carshop.ecommerce.dto.RegisterRequest;
import com.carshop.ecommerce.dto.UserDto;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.security.JwtUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtils jwtUtils) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
            SecurityContextHolder.getContext().setAuthentication(authentication);

            User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UnauthorizedException("Invalid username or password"));

            String token = jwtUtils.generateToken(user.getUsername(), user.getRole().name());

            return new AuthResponse(
                token,
                "Bearer",
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name()
            );
        } catch (BadCredentialsException e) {
            throw new UnauthorizedException("Invalid username or password");
        }
    }

    @Transactional
    public AuthResponse registerCustomer(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username is already in use");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered");
        }

        User user = new User(
            request.getUsername().trim(),
            request.getEmail().trim(),
            passwordEncoder.encode(request.getPassword()),
            request.getFullName() != null ? request.getFullName().trim() : request.getUsername(),
            Role.ROLE_CUSTOMER
        );
        user.setPhone(request.getPhone());
        userRepository.save(user);

        String token = jwtUtils.generateToken(user.getUsername(), user.getRole().name());

        return new AuthResponse(
            token,
            "Bearer",
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getFullName(),
            user.getRole().name()
        );
    }

    @Transactional
    public AuthResponse bootstrapInitialAdmin(RegisterRequest request) {
        long adminCount = userRepository.findByRole(Role.ROLE_ADMIN).size();
        if (adminCount > 0) {
            throw new BadRequestException("Administrator already exists. Public bootstrap is disabled.");
        }

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username is already in use");
        }

        User admin = new User(
            request.getUsername().trim(),
            request.getEmail().trim(),
            passwordEncoder.encode(request.getPassword()),
            request.getFullName() != null ? request.getFullName().trim() : "Administrator",
            Role.ROLE_ADMIN
        );
        admin.setPhone(request.getPhone());
        userRepository.save(admin);

        String token = jwtUtils.generateToken(admin.getUsername(), admin.getRole().name());

        return new AuthResponse(
            token,
            "Bearer",
            admin.getId(),
            admin.getUsername(),
            admin.getEmail(),
            admin.getFullName(),
            admin.getRole().name()
        );
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String username) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new UnauthorizedException("User session not found"));

        return new UserDto(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getFullName(),
            user.getRole().name(),
            user.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public boolean hasAnyAdmin() {
        return !userRepository.findByRole(Role.ROLE_ADMIN).isEmpty();
    }
}
