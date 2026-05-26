package com.example.security.profile;

import jakarta.persistence.*;

/**
 * UserProfile — perfil extendido de usuario (separado de las credenciales).
 */
@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    private Long userId;

    private String displayName;
    private String avatarUrl;
    private String bio;
    private String locale;
    private boolean newsletterEnabled;

    public UserProfile() {}

    public UserProfile(Long userId, String displayName) {
        this.userId = userId;
        this.displayName = displayName;
        this.locale = "es";
        this.newsletterEnabled = true;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long id) { this.userId = id; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String d) { this.displayName = d; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String a) { this.avatarUrl = a; }
    public String getBio() { return bio; }
    public void setBio(String b) { this.bio = b; }
    public String getLocale() { return locale; }
    public void setLocale(String l) { this.locale = l; }
    public boolean isNewsletterEnabled() { return newsletterEnabled; }
    public void setNewsletterEnabled(boolean n) { this.newsletterEnabled = n; }
}
