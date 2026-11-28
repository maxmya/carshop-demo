package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.HealthDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class HealthService {

    private final String version;

    public HealthService(@Value("${app.version:unknown}") String version) {
        this.version = version;
    }

    public HealthDto getHealth() {
        return new HealthDto("UP", version);
    }
}
