package com.portfolio.backend.service;

import com.portfolio.backend.model.User;
import com.portfolio.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private final UserRepository userRepository;

    public AdminService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private void ensureActorIsAdmin(String actorId) {
        if (actorId == null || actorId.isBlank()) {
            throw new IllegalArgumentException("Admin ID керек (X-Admin-Id)");
        }
        User actor = userRepository.findById(actorId)
                .orElseThrow(() -> new IllegalArgumentException("Admin табылмады"));
        if (!"ADMIN".equals(actor.getRole())) {
            throw new SecurityException("Тек ADMIN жасай алады");
        }
    }

    public void deleteUserAsAdmin(String actorId, String targetUserId) {
        ensureActorIsAdmin(actorId);

        if (actorId.equals(targetUserId)) {
            throw new SecurityException("Admin өзін жоя алмайды");
        }

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new IllegalArgumentException("Пайдаланушы табылмады"));

        if ("ADMIN".equals(target.getRole())) {
            long admins = userRepository.countByRole("ADMIN");
            if (admins <= 1) {
                throw new SecurityException("Соңғы ADMIN-ды жоюға болмайды");
            }
        }

        userRepository.deleteById(targetUserId);
    }

    public User changeUserRoleAsAdmin(String actorId, String targetUserId, String newRole) {
        ensureActorIsAdmin(actorId);

        if (actorId.equals(targetUserId)) {
            throw new SecurityException("Admin өз ролін өзгерте алмайды");
        }

        if (newRole == null || (!newRole.equals("ADMIN") && !newRole.equals("USER"))) {
            throw new IllegalArgumentException("Role тек ADMIN немесе USER болуы керек");
        }

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new IllegalArgumentException("Пайдаланушы табылмады"));

        if ("ADMIN".equals(target.getRole()) && "USER".equals(newRole)) {
            long admins = userRepository.countByRole("ADMIN");
            if (admins <= 1) {
                throw new SecurityException("Соңғы ADMIN-ды USER қылып өзгертуге болмайды");
            }
        }

        target.setRole(newRole);
        return userRepository.save(target);
    }
}
