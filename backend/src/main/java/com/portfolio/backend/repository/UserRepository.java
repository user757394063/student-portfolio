package com.portfolio.backend.repository;

import com.portfolio.backend.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    List<User> findByIsPublic(Boolean isPublic);

    long countByIsPublic(Boolean isPublic);

    List<User> findByRoleIgnoreCase(String role);

    long countByRole(String role);

    List<User> findTop10ByOrderByCreatedAtDesc();
    
}