package com.portfolio.backend.service;

import com.portfolio.backend.model.PasswordResetToken;
import com.portfolio.backend.model.User;
import com.portfolio.backend.repository.PasswordResetTokenRepository;
import com.portfolio.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.Random;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final Random random = new Random();

    public PasswordResetService(UserRepository userRepository,
                                PasswordResetTokenRepository tokenRepository,
                                PasswordEncoder passwordEncoder,
                                EmailService emailService) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    public void requestPasswordReset(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email талап етіледі");
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("Бұл email бойынша пайдаланушы табылмады");
        }

        tokenRepository.deleteByEmail(email);

        String code = generateCode();
        Instant now = Instant.now();
        Instant expiresAt = now.plus(15, ChronoUnit.MINUTES); 

        PasswordResetToken token = new PasswordResetToken(email, code, now, expiresAt);
        tokenRepository.save(token);

        String subject = "Құпиясөзді қалпына келтіру коды";
        String text = "Сіздің құпиясөзді қалпына келтіру кодыңыз: "
                + code
                + "\nКод 15 минут ішінде жарамды.\n\nЕгер бұл әрекетті өзіңіз жасамаған болсаңыз, бұл хатты елемеуге болады.";

        emailService.sendPlainText(email, subject, text);
    }

    public void confirmPasswordReset(String email, String code, String newPassword) {
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email талап етіледі");
        }
        if (code == null || code.trim().isEmpty()) {
            throw new IllegalArgumentException("Код талап етіледі");
        }
        if (newPassword == null || newPassword.trim().isEmpty()) {
            throw new IllegalArgumentException("Жаңа құпиясөз талап етіледі");
        }

        Optional<PasswordResetToken> tokenOpt =
                tokenRepository.findByEmailAndCodeAndUsedIsFalse(email, code);

        if (tokenOpt.isEmpty()) {
            throw new IllegalArgumentException("Қате код немесе email");
        }

        PasswordResetToken token = tokenOpt.get();

        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Кодтың мерзімі өтіп кеткен");
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("Бұл email бойынша пайдаланушы табылмады");
        }

        User user = userOpt.get();
        String encoded = passwordEncoder.encode(newPassword);
        user.setPassword(encoded);
        userRepository.save(user);

        token.setUsed(true);
        tokenRepository.save(token);
    }

    private String generateCode() {
        int num = 100000 + random.nextInt(900000); // 6-значный
        return String.valueOf(num);
    }
}
