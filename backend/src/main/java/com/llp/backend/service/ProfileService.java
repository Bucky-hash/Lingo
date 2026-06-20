package com.llp.backend.service;

import com.llp.backend.dto.ProfileResponse;
import com.llp.backend.dto.UpdateProfileRequest;
import com.llp.backend.entity.*;
import com.llp.backend.repository.SpeakingAttemptRepository;
import com.llp.backend.repository.SubscriptionRepository;
import com.llp.backend.repository.UserRepository;
import com.llp.backend.repository.UserVocabProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final ProgressService progressService;
    private final UserVocabProgressRepository vocabProgressRepository;
    private final SpeakingAttemptRepository speakingAttemptRepository;
    private final SubscriptionRepository subscriptionRepository;

    public ProfileResponse build(User user) {
        UserProgress progress = progressService.getOrCreate(user);
        long mastered = vocabProgressRepository.countByUserAndMasteredTrue(user);
        long attempts = speakingAttemptRepository.findByUserOrderByCreatedAtDesc(user).size();
        double avgPronunciation = Optional.ofNullable(
                speakingAttemptRepository.findAveragePronunciationScore(user)).orElse(0.0);

        Subscription subscription = subscriptionRepository.findByUser(user).orElse(null);
        Plan plan = subscription != null ? subscription.getPlan() : Plan.FREE;
        boolean premium = plan != Plan.FREE && subscription != null && Boolean.TRUE.equals(subscription.getActive());

        return new ProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getAvatarUrl(),
                user.getCurrentLevel().name(),
                progress.getXp(),
                progress.getStreak(),
                progress.getLeague().name(),
                mastered,
                attempts,
                Math.round(avgPronunciation * 10.0) / 10.0,
                plan.name(),
                premium
        );
    }

    @Transactional
    public ProfileResponse update(User user, UpdateProfileRequest request) {
        if (request.displayName() != null && !request.displayName().isBlank()) {
            user.setDisplayName(request.displayName());
        }
        if (request.avatarUrl() != null) {
            user.setAvatarUrl(request.avatarUrl());
        }
        if (request.currentLevel() != null && !request.currentLevel().isBlank()) {
            user.setCurrentLevel(Level.valueOf(request.currentLevel()));
        }
        userRepository.save(user);
        return build(user);
    }
}
