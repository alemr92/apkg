package com.example.security.profile;

import com.example.security.auth.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * ProfileService — gestiona perfiles de usuario (datos no-credenciales).
 */
@Service
public class ProfileService {

    private final UserProfileRepository profileRepository;
    private final UserRepository userRepository;

    public ProfileService(UserProfileRepository profileRepository, UserRepository userRepository) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    public Optional<UserProfile> getProfile(Long userId) {
        return profileRepository.findById(userId);
    }

    public Optional<UserProfile> getProfileByUsername(String username) {
        return userRepository.findByUsername(username)
                .flatMap(u -> profileRepository.findById(u.getId()));
    }

    @Transactional
    public UserProfile updateProfile(Long userId, UserProfile updated) {
        UserProfile profile = profileRepository.findById(userId)
                .orElseGet(() -> new UserProfile(userId, updated.getDisplayName()));
        if (updated.getDisplayName() != null) profile.setDisplayName(updated.getDisplayName());
        if (updated.getBio() != null) profile.setBio(updated.getBio());
        if (updated.getAvatarUrl() != null) profile.setAvatarUrl(updated.getAvatarUrl());
        if (updated.getLocale() != null) profile.setLocale(updated.getLocale());
        profile.setNewsletterEnabled(updated.isNewsletterEnabled());
        return profileRepository.save(profile);
    }

    @Transactional
    public void deleteProfile(Long userId) {
        profileRepository.deleteById(userId);
    }
}
