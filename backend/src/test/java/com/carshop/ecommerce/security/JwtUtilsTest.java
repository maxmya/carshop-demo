package com.carshop.ecommerce.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilsTest {

    private JwtUtils jwtUtils;

    @BeforeEach
    void setUp() {
        jwtUtils = new JwtUtils();
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", "9a6747f3b61f9d50452f1437156947230b777648366914b4df6298516086f6d5");
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 3600000L);
    }

    @Test
    void testGenerateAndValidateToken() {
        UserDetails userDetails = new User("testuser", "password",
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_CUSTOMER")));

        String token = jwtUtils.generateToken(userDetails, "ROLE_CUSTOMER");

        assertNotNull(token);
        assertTrue(jwtUtils.validateToken(token));
        assertTrue(jwtUtils.validateToken(token, userDetails));
        assertEquals("testuser", jwtUtils.getUsernameFromToken(token));
        assertEquals("ROLE_CUSTOMER", jwtUtils.getRoleFromToken(token));
    }

    @Test
    void testInvalidToken() {
        assertFalse(jwtUtils.validateToken("invalid.token.here"));
    }
}
