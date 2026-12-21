package com.swiggy.breaksure.auth;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "campus_id", nullable = false)
    private Long campusId;

    @Column(name = "verification_method", nullable = false, length = 30)
    private String verificationMethod;

    @Column(name = "campus_verified", nullable = false)
    private boolean campusVerified = false;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Long getCampusId() { return campusId; }
    public void setCampusId(Long campusId) { this.campusId = campusId; }
    public String getVerificationMethod() { return verificationMethod; }
    public void setVerificationMethod(String verificationMethod) { this.verificationMethod = verificationMethod; }
    public boolean isCampusVerified() { return campusVerified; }
    public void setCampusVerified(boolean campusVerified) { this.campusVerified = campusVerified; }
    public Instant getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
}

