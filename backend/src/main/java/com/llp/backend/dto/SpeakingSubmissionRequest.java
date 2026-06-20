package com.llp.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SpeakingSubmissionRequest(
        @NotNull Long promptId,
        @NotBlank String transcribedText,
        String audioUrl
) {
}
