package com.swiggy.breaksure.qr;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "pickup_passes")
public class PickupPass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false, unique = true)
    private Long orderId;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(name = "raw_token_encrypted", nullable = false)
    private String rawTokenEncrypted;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "used_at")
    private Instant usedAt;

    @Column(name = "verified_by_staff_id")
    private Long verifiedByStaffId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public String getTokenHash() { return tokenHash; }
    public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
    public String getRawTokenEncrypted() { return rawTokenEncrypted; }
    public void setRawTokenEncrypted(String rawTokenEncrypted) { this.rawTokenEncrypted = rawTokenEncrypted; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getUsedAt() { return usedAt; }
    public void setUsedAt(Instant usedAt) { this.usedAt = usedAt; }
    public Long getVerifiedByStaffId() { return verifiedByStaffId; }
    public void setVerifiedByStaffId(Long verifiedByStaffId) { this.verifiedByStaffId = verifiedByStaffId; }
    public Instant getCreatedAt() { return createdAt; }
}

