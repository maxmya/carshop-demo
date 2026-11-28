package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.HealthDto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class HealthServiceTest {

    @Test
    void getHealth_returnsUpAndConfiguredVersion() {
        HealthService service = new HealthService("1.2.3");

        HealthDto health = service.getHealth();

        assertEquals("UP", health.getStatus());
        assertEquals("1.2.3", health.getVersion());
    }
}
