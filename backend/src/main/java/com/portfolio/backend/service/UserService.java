package com.portfolio.backend.service;

import com.portfolio.backend.model.*;
import com.portfolio.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Optional<User> authenticate(String usernameOrEmail, String rawPassword) {
        Optional<User> userOpt = userRepository.findByUsername(usernameOrEmail);
        if (!userOpt.isPresent()) {
            userOpt = userRepository.findByEmail(usernameOrEmail);
        }

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(rawPassword, user.getPassword())) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }

    public User register(User user) {
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new IllegalArgumentException("Username талап етіледі");
        }
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email талап етіледі");
        }
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Password талап етіледі");
        }

        if (userRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Бұл пайдаланушы аты бос емес");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Бұл email бос емес");
        }

        if (user.getName() == null) {
            user.setName(user.getUsername());
        }
        if (user.getTitle() == null) {
            user.setTitle("Студент");
        }
        if (user.getIsPublic() == null) {
            user.setIsPublic(true);
        }
        if (user.getProjects() == null) {
            user.setProjects(List.of());
        }
        if (user.getAchievements() == null) {
            user.setAchievements(List.of());
        }
        if (user.getCertificates() == null) {
            user.setCertificates(List.of());
        }

        if (user.getRole() == null || user.getRole().trim().isEmpty()) {
            long count = userRepository.count();
            if (count == 0) {
                user.setRole("ADMIN");
            } else {
                user.setRole("USER");
            }
        }

        if (user.getCreatedAt() == null) {
            user.setCreatedAt(java.time.Instant.now());
        }

        String hashedPassword = passwordEncoder.encode(user.getPassword());
        user.setPassword(hashedPassword);

        return userRepository.save(user);
    }

    public User updateUser(String id, User userDetails) {
        return userRepository.findById(id)
                .map(user -> {
                    if (userDetails.getName() != null) user.setName(userDetails.getName());
                    if (userDetails.getTitle() != null) user.setTitle(userDetails.getTitle());
                    if (userDetails.getUniversity() != null) user.setUniversity(userDetails.getUniversity());
                    if (userDetails.getEmail() != null) user.setEmail(userDetails.getEmail());
                    if (userDetails.getPhone() != null) user.setPhone(userDetails.getPhone());
                    if (userDetails.getBio() != null) user.setBio(userDetails.getBio());
                    if (userDetails.getAvatar() != null) user.setAvatar(userDetails.getAvatar());
                    if (userDetails.getIsPublic() != null) user.setIsPublic(userDetails.getIsPublic());
                    if (userDetails.getProjects() != null) user.setProjects(userDetails.getProjects());
                    if (userDetails.getAchievements() != null) user.setAchievements(userDetails.getAchievements());
                    if (userDetails.getCertificates() != null) user.setCertificates(userDetails.getCertificates());
                    return userRepository.save(user);
                })
                .orElseThrow(() -> new RuntimeException("Пайдаланушы табылмады: " + id));
    }

    public User updateProfile(String id, User profileDetails) {
        return userRepository.findById(id)
                .map(user -> {
                    if (profileDetails.getName() != null) user.setName(profileDetails.getName());
                    if (profileDetails.getTitle() != null) user.setTitle(profileDetails.getTitle());
                    if (profileDetails.getUniversity() != null) user.setUniversity(profileDetails.getUniversity());
                    if (profileDetails.getEmail() != null) user.setEmail(profileDetails.getEmail());
                    if (profileDetails.getPhone() != null) user.setPhone(profileDetails.getPhone());
                    if (profileDetails.getBio() != null) user.setBio(profileDetails.getBio());
                    if (profileDetails.getAvatar() != null) user.setAvatar(profileDetails.getAvatar());
                    if (profileDetails.getIsPublic() != null) user.setIsPublic(profileDetails.getIsPublic());
                    return userRepository.save(user);
                })
                .orElseThrow(() -> new RuntimeException("Пайдаланушы табылмады: " + id));
    }

    public User updateProjects(String id, List<Project> projects) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setProjects(projects);
                    return userRepository.save(user);
                })
                .orElseThrow(() -> new RuntimeException("Пайдаланушы табылмады: " + id));
    }

    public User updateAchievements(String id, List<Achievement> achievements) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setAchievements(achievements);
                    return userRepository.save(user);
                })
                .orElseThrow(() -> new RuntimeException("Пайдаланушы табылмады: " + id));
    }

    public User updateCertificates(String id, List<Certificate> certificates) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setCertificates(certificates);
                    return userRepository.save(user);
                })
                .orElseThrow(() -> new RuntimeException("Пайдаланушы табылмады: " + id));
    }
}