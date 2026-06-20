package com.llp.backend.dto;

import java.time.Instant;

public record VocabReviewResponse(
        Long vocabWordId,
        Integer repetitions,
        Double easeFactor,
        Integer intervalDays,
        Instant dueAt,
        Boolean mastered,
        Integer xpAwarded
) {
}
