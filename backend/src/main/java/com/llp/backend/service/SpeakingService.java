package com.llp.backend.service;

import com.llp.backend.dto.SpeakingPromptDto;
import com.llp.backend.dto.SpeakingResultDto;
import com.llp.backend.dto.SpeakingSubmissionRequest;
import com.llp.backend.entity.SpeakingAttempt;
import com.llp.backend.entity.SpeakingPrompt;
import com.llp.backend.entity.User;
import com.llp.backend.exception.ResourceNotFoundException;
import com.llp.backend.repository.SpeakingAttemptRepository;
import com.llp.backend.repository.SpeakingPromptRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SpeakingService {

    private static final int XP_PER_ATTEMPT = 8;
    private static final int XP_BONUS_HIGH_SCORE = 12;

    private final SpeakingPromptRepository promptRepository;
    private final SpeakingAttemptRepository attemptRepository;
    private final ProgressService progressService;

    public List<SpeakingPromptDto> prompts() {
        return promptRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public SpeakingResultDto submit(User user, SpeakingSubmissionRequest request) {
        SpeakingPrompt prompt = promptRepository.findById(request.promptId())
                .orElseThrow(() -> new ResourceNotFoundException("Prompt not found: " + request.promptId()));

        int score = scorePronunciation(prompt.getText(), request.transcribedText());

        SpeakingAttempt attempt = SpeakingAttempt.builder()
                .user(user)
                .prompt(prompt)
                .pronunciationScore(score)
                .audioUrl(request.audioUrl())
                .createdAt(Instant.now())
                .build();
        attempt = attemptRepository.save(attempt);

        int xp = XP_PER_ATTEMPT + (score >= 90 ? XP_BONUS_HIGH_SCORE : 0);
        progressService.addXp(user, xp);

        return new SpeakingResultDto(attempt.getId(), score, feedbackFor(score), xp);
    }

    public Double averageScore(User user) {
        return Optional.ofNullable(attemptRepository.findAveragePronunciationScore(user)).orElse(0.0);
    }

    private int scorePronunciation(String expected, String actual) {
        String a = normalize(expected);
        String b = normalize(actual);
        int distance = levenshtein(a, b);
        int maxLen = Math.max(a.length(), b.length());
        if (maxLen == 0) return 100;
        double similarity = 1.0 - ((double) distance / maxLen);
        return (int) Math.round(Math.max(0, Math.min(1, similarity)) * 100);
    }

    private String normalize(String s) {
        return s.toLowerCase().replaceAll("[^a-z0-9 ]", "").trim();
    }

    private int levenshtein(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1), dp[i - 1][j - 1] + cost);
            }
        }
        return dp[a.length()][b.length()];
    }

    private String feedbackFor(int score) {
        if (score >= 90) return "Excellent pronunciation!";
        if (score >= 70) return "Good job, keep practicing the tricky sounds.";
        if (score >= 50) return "Decent attempt, try speaking more slowly and clearly.";
        return "Keep practicing, listen to the example audio again.";
    }

    private SpeakingPromptDto toDto(SpeakingPrompt p) {
        return new SpeakingPromptDto(p.getId(), p.getText(), p.getIpa(), p.getLevel() != null ? p.getLevel().name() : null);
    }
}
