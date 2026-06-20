package com.llp.backend.dto;

import jakarta.validation.constraints.NotNull;

public record VocabReviewRequest(
        @NotNull Long vocabWordId,
        @NotNull Boolean correct,
        @NotNull Integer quality
) {
}
