package com.llp.backend.service;

import com.llp.backend.dto.AuthResponse;
import com.llp.backend.dto.LoginRequest;
import com.llp.backend.dto.RegisterRequest;
import com.llp.backend.entity.*;
import com.llp.backend.exception.BadRequestException;
import com.llp.backend.repository.SubscriptionRepository;
import com.llp.backend.repository.UserProgressRepository;
import com.llp.backend.repository.UserRepository;
import com.llp.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserProgressRepository userProgressRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Email already registered");
        }

        User user = User.builder()
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .displayName(request.displayName())
                .role(Role.USER)
                .currentLevel(Level.A1)
                .createdAt(Instant.now())
                .build();
        user = userRepository.save(user);

        UserProgress progress = UserProgress.builder()
                .user(user)
                .xp(0)
                .streak(0)
                .league(League.BRONZE)
                .build();
        userProgressRepository.save(progress);

        Subscription subscription = Subscription.builder()
                .user(user)
                .plan(Plan.FREE)
                .active(true)
                .startedAt(Instant.now())
                .build();
        subscriptionRepository.save(subscription);

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getDisplayName());
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getDisplayName());
    }
}
