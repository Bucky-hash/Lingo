package com.llp.backend.service;

import com.llp.backend.entity.UserVocabProgress;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class SrsService {

    public void applyReview(UserVocabProgress progress, int quality) {
        double ease = progress.getEaseFactor();
        int repetitions = progress.getRepetitions();
        int interval = progress.getIntervalDays();

        if (quality < 3) {
            repetitions = 0;
            interval = 1;
        } else {
            repetitions += 1;
            if (repetitions == 1) {
                interval = 1;
            } else if (repetitions == 2) {
                interval = 6;
            } else {
                interval = (int) Math.round(interval * ease);
            }
            ease = ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
            if (ease < 1.3) {
                ease = 1.3;
            }
        }

        progress.setRepetitions(repetitions);
        progress.setEaseFactor(ease);
        progress.setIntervalDays(interval);
        progress.setDueAt(Instant.now().plus(interval, ChronoUnit.DAYS));
        progress.setLastReviewedAt(Instant.now());
        progress.setMastered(repetitions >= 3 && ease >= 2.0);
    }
}
