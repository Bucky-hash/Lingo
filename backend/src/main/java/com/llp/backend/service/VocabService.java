package com.llp.backend.service;

import com.llp.backend.dto.VocabReviewRequest;
import com.llp.backend.dto.VocabReviewResponse;
import com.llp.backend.dto.VocabWordDto;
import com.llp.backend.entity.User;
import com.llp.backend.entity.UserVocabProgress;
import com.llp.backend.entity.VocabWord;
import com.llp.backend.exception.ResourceNotFoundException;
import com.llp.backend.repository.UserVocabProgressRepository;
import com.llp.backend.repository.VocabWordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VocabService {

    private static final int XP_PER_REVIEW = 5;
    private static final int XP_PER_MASTER = 20;

    private final VocabWordRepository vocabWordRepository;
    private final UserVocabProgressRepository progressRepository;
    private final SrsService srsService;
    private final ProgressService progressService;

    public List<VocabWordDto> dueWords(User user) {
        List<UserVocabProgress> due = progressRepository.findByUserAndDueAtBefore(user, Instant.now());
        return due.stream().map(this::toDto).toList();
    }

    public List<VocabWordDto> allWords(User user) {
        return vocabWordRepository.findAll().stream()
                .map(word -> {
                    UserVocabProgress progress = progressRepository.findByUserAndVocabWord(user, word).orElse(null);
                    return toDto(word, progress);
                })
                .toList();
    }

    @Transactional
    public VocabReviewResponse review(User user, VocabReviewRequest request) {
        VocabWord word = vocabWordRepository.findById(request.vocabWordId())
                .orElseThrow(() -> new ResourceNotFoundException("Vocab word not found: " + request.vocabWordId()));

        UserVocabProgress progress = progressRepository.findByUserAndVocabWord(user, word)
                .orElseGet(() -> UserVocabProgress.builder()
                        .user(user)
                        .vocabWord(word)
                        .repetitions(0)
                        .easeFactor(2.5)
                        .intervalDays(0)
                        .dueAt(Instant.now())
                        .mastered(false)
                        .build());

        boolean wasMastered = Boolean.TRUE.equals(progress.getMastered());
        srsService.applyReview(progress, request.quality());
        progress = progressRepository.save(progress);

        int xp = XP_PER_REVIEW;
        if (!wasMastered && Boolean.TRUE.equals(progress.getMastered())) {
            xp += XP_PER_MASTER;
        }
        progressService.addXp(user, xp);

        return new VocabReviewResponse(
                word.getId(),
                progress.getRepetitions(),
                progress.getEaseFactor(),
                progress.getIntervalDays(),
                progress.getDueAt(),
                progress.getMastered(),
                xp
        );
    }

    private VocabWordDto toDto(UserVocabProgress progress) {
        return toDto(progress.getVocabWord(), progress);
    }

    private VocabWordDto toDto(VocabWord word, UserVocabProgress progress) {
        boolean due = progress == null || (progress.getDueAt() != null && !progress.getDueAt().isAfter(Instant.now()));
        boolean mastered = progress != null && Boolean.TRUE.equals(progress.getMastered());
        return new VocabWordDto(
                word.getId(),
                word.getWord(),
                word.getIpa(),
                word.getDefinition(),
                word.getExample(),
                word.getSourceVideo() != null ? word.getSourceVideo().getTitle() : null,
                word.getDistractors(),
                due,
                mastered
        );
    }
}
