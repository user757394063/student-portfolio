package com.portfolio.backend.controller;

import com.portfolio.backend.dto.RoleUpdateRequest;
import com.portfolio.backend.model.*;
import com.portfolio.backend.repository.UserRepository;
import com.portfolio.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.portfolio.backend.service.LogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final UserRepository userRepository;
    private final UserService userService;

    private static final Logger log = LoggerFactory.getLogger(AdminController.class);
    private final LogService logService;

    public AdminController(UserRepository userRepository, UserService userService, LogService logService) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.logService = logService;
    }

    private boolean isAdmin(String adminId) {
        Optional<User> adminOpt = userRepository.findById(adminId);
        return adminOpt.isPresent()
                && adminOpt.get().getRole() != null
                && adminOpt.get().getRole().equalsIgnoreCase("ADMIN");
    }

    private ResponseEntity<?> checkAdmin(String adminId) {
        if (adminId == null || adminId.trim().isEmpty()) {
            return ResponseEntity.status(403)
                    .body("adminId талап етіледі");
        }
        if (!isAdmin(adminId)) {
            return ResponseEntity
                    .status(403)
                    .body("Бұл әрекетті жасауға Админ құқығы жоқ");
        }
        return null;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getAdminMe(@RequestParam String adminId) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        return userRepository.findById(adminId)
                .map(user -> {
                    user.setPassword(null);
                    return ResponseEntity.ok(user);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/users")
    public ResponseEntity<?> getUsersForAdmin(
            @RequestParam String adminId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean isPublic,
            @RequestParam(required = false, defaultValue = "createdAt") String sort,
            @RequestParam(required = false, defaultValue = "desc") String direction
    ) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        List<User> users = userRepository.findAll();

        Stream<User> stream = users.stream();

        if (q != null && !q.trim().isEmpty()) {
            String query = q.trim().toLowerCase();
            stream = stream.filter(u ->
                    (u.getUsername() != null && u.getUsername().toLowerCase().contains(query)) ||
                    (u.getEmail() != null && u.getEmail().toLowerCase().contains(query)) ||
                    (u.getName() != null && u.getName().toLowerCase().contains(query))
            );
        }

        if (username != null && !username.trim().isEmpty()) {
            String uname = username.trim().toLowerCase();
            stream = stream.filter(u ->
                    u.getUsername() != null && u.getUsername().toLowerCase().contains(uname)
            );
        }

        if (email != null && !email.trim().isEmpty()) {
            String em = email.trim().toLowerCase();
            stream = stream.filter(u ->
                    u.getEmail() != null && u.getEmail().toLowerCase().contains(em)
            );
        }

        if (role != null && !role.trim().isEmpty()) {
            String r = role.trim().toUpperCase();
            stream = stream.filter(u ->
                    u.getRole() != null && u.getRole().toUpperCase().equals(r)
            );
        }

        if (isPublic != null) {
            stream = stream.filter(u ->
                    u.getIsPublic() != null && u.getIsPublic().equals(isPublic)
            );
        }

        Comparator<User> comparator;
        switch (sort) {
            case "username":
                comparator = Comparator.comparing(
                        u -> Optional.ofNullable(u.getUsername()).orElse("")
                );
                break;
            case "email":
                comparator = Comparator.comparing(
                        u -> Optional.ofNullable(u.getEmail()).orElse("")
                );
                break;
            case "createdAt":
            default:
                comparator = Comparator.comparing(
                        u -> Optional.ofNullable(u.getCreatedAt())
                                .orElse(java.time.Instant.EPOCH)
                );
                break;
        }

        if ("desc".equalsIgnoreCase(direction)) {
            comparator = comparator.reversed();
        }

        List<User> result = stream
                .sorted(comparator)
                .peek(u -> u.setPassword(null))
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable String id,
            @RequestParam String adminId,
            @RequestBody RoleUpdateRequest request
    ) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        if (request.getRole() == null ||
                (!request.getRole().equalsIgnoreCase("ADMIN")
                        && !request.getRole().equalsIgnoreCase("USER"))) {
            return ResponseEntity.badRequest()
                    .body("Роль тек USER немесе ADMIN болуы керек");
        }

        return userRepository.findById(id)
                .map(user -> {
                    user.setRole(request.getRole().toUpperCase());
                    User saved = userRepository.save(user);
                    saved.setPassword(null);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUserAsAdmin(
            @PathVariable String id,
            @RequestParam String adminId
    ) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        userRepository.deleteById(id);
        return ResponseEntity.ok("Пайдаланушы админ арқылы жойылды");
    }

    @PutMapping("/users/{id}/projects")
    public ResponseEntity<?> adminUpdateProjects(
            @PathVariable String id,
            @RequestParam String adminId,
            @RequestBody List<Project> projects
    ) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        try {
            User updated = userService.updateProjects(id, projects);
            updated.setPassword(null);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Жобаларды админ арқылы жаңарту қатесі: " + e.getMessage());
        }
    }

    @PutMapping("/users/{id}/achievements")
    public ResponseEntity<?> adminUpdateAchievements(
            @PathVariable String id,
            @RequestParam String adminId,
            @RequestBody List<Achievement> achievements
    ) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        try {
            User updated = userService.updateAchievements(id, achievements);
            updated.setPassword(null);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Жетістіктерді админ арқылы жаңарту қатесі: " + e.getMessage());
        }
    }

    @PutMapping("/users/{id}/certificates")
    public ResponseEntity<?> adminUpdateCertificates(
            @PathVariable String id,
            @RequestParam String adminId,
            @RequestBody List<Certificate> certificates
    ) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        try {
            User updated = userService.updateCertificates(id, certificates);
            updated.setPassword(null);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Сертификаттарды админ арқылы жаңарту қатесі: " + e.getMessage());
        }
    }

    @GetMapping("/stats/overview")
    public ResponseEntity<?> getOverviewStats(@RequestParam String adminId) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        long totalUsers = userRepository.count();
        long publicUsers = userRepository.countByIsPublic(true);
        long privateUsers = totalUsers - publicUsers;
        long adminCount = userRepository.findByRoleIgnoreCase("ADMIN").size();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("publicUsers", publicUsers);
        stats.put("privateUsers", privateUsers);
        stats.put("adminCount", adminCount);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/recent-users")
    public ResponseEntity<?> getRecentUsers(@RequestParam String adminId) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        List<User> recent = userRepository.findTop10ByOrderByCreatedAtDesc();
        recent.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(recent);
    }

    @GetMapping("/logs")
    public ResponseEntity<?> getLogs(
            @RequestParam String adminId,
            @RequestParam(required = false, defaultValue = "INFO") String level,
            @RequestParam(required = false, defaultValue = "300") Integer lines
    ) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;

        String path = logService.getLogFilePath(level);
        String content = logService.tail(path, lines);

        log.info("ADMIN_LOG_VIEW: adminId={}, level={}, lines={}", adminId, level, lines);
        return ResponseEntity.ok(content);
    }

    @GetMapping("/logs/levels")
    public ResponseEntity<?> getLogLevels(@RequestParam String adminId) {
        ResponseEntity<?> check = checkAdmin(adminId);
        if (check != null) return check;
        return ResponseEntity.ok(logService.listLevels());
    }

}
