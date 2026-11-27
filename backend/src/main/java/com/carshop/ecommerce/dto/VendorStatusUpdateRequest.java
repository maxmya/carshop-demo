package com.carshop.ecommerce.dto;

import com.carshop.ecommerce.entity.VendorStatus;
import jakarta.validation.constraints.NotNull;

public class VendorStatusUpdateRequest {

    @NotNull(message = "Status is required")
    private VendorStatus status;

    public VendorStatusUpdateRequest() {}

    public VendorStatusUpdateRequest(VendorStatus status) {
        this.status = status;
    }

    public VendorStatus getStatus() { return status; }
    public void setStatus(VendorStatus status) { this.status = status; }
}
