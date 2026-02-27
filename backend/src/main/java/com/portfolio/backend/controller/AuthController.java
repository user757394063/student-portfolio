package com.portfolio.backend.controller;

import com.portfolio.backend.dto.PasswordResetRequestDto;
import com.portfolio.backend.dto.PasswordResetConfirmDto;
import com.portfolio.backend.service.PasswordResetService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final PasswordResetService passwordResetService;

    public AuthController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/password-reset/request")
    public ResponseEntity<?> requestPasswordReset(@RequestBody PasswordResetRequestDto request) {
        try {
            passwordResetService.requestPasswordReset(request.getEmail());
            return ResponseEntity.ok("Құпиясөзді қалпына келтіру коды email-ге жіберілді");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Құпиясөзді қалпына келтіру сұранысы кезінде қате: " + e.getMessage());
        }
    }

    @PostMapping("/password-reset/confirm")
    public ResponseEntity<?> confirmPasswordReset(@RequestBody PasswordResetConfirmDto request) {
        try {
            passwordResetService.confirmPasswordReset(
                    request.getEmail(),
                    request.getCode(),
                    request.getNewPassword()
            );
            return ResponseEntity.ok("Құпиясөз сәтті өзгертілді");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Құпиясөзді қалпына келтіруді растау кезінде қате: " + e.getMessage());
        }
    }
}
