package com.portfolio.backend.repository;

import com.portfolio.backend.model.PasswordResetToken;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends MongoRepository<PasswordResetToken, String> {

    Optional<PasswordResetToken> findByEmailAndCodeAndUsedIsFalse(String email, String code);

    void deleteByEmail(String email);
}
