package com.swiggy.breaksure.campus;

import jakarta.persistence.*;

@Entity
@Table(name = "campuses")
public class Campus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(name = "allowed_email_domains")
    private String allowedEmailDomains;

    @Column(name = "access_code", length = 30)
    private String accessCode;

    @Column(name = "admin_user_id")
    private Long adminUserId;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getAllowedEmailDomains() { return allowedEmailDomains; }
    public void setAllowedEmailDomains(String allowedEmailDomains) { this.allowedEmailDomains = allowedEmailDomains; }
    public String getAccessCode() { return accessCode; }
    public void setAccessCode(String accessCode) { this.accessCode = accessCode; }
    public Long getAdminUserId() { return adminUserId; }
    public void setAdminUserId(Long adminUserId) { this.adminUserId = adminUserId; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
}

