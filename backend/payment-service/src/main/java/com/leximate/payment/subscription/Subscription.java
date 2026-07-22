package com.leximate.payment.subscription;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "subscriptions")
public class Subscription {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SubscriptionStatus status;

    @Column(name = "paystack_customer_code")
    private String paystackCustomerCode;

    @Column(name = "current_period_end")
    private OffsetDateTime currentPeriodEnd;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    protected Subscription() {
    }

    public Subscription(UUID userId, SubscriptionStatus status, String paystackCustomerCode,
                         OffsetDateTime currentPeriodEnd, OffsetDateTime updatedAt) {
        this.userId = userId;
        this.status = status;
        this.paystackCustomerCode = paystackCustomerCode;
        this.currentPeriodEnd = currentPeriodEnd;
        this.updatedAt = updatedAt;
    }

    public UUID getUserId() {
        return userId;
    }

    public SubscriptionStatus getStatus() {
        return status;
    }

    public void setStatus(SubscriptionStatus status) {
        this.status = status;
    }

    public String getPaystackCustomerCode() {
        return paystackCustomerCode;
    }

    public void setPaystackCustomerCode(String paystackCustomerCode) {
        this.paystackCustomerCode = paystackCustomerCode;
    }

    public OffsetDateTime getCurrentPeriodEnd() {
        return currentPeriodEnd;
    }

    public void setCurrentPeriodEnd(OffsetDateTime currentPeriodEnd) {
        this.currentPeriodEnd = currentPeriodEnd;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
