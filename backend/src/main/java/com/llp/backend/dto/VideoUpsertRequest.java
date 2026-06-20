package com.llp.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record VideoUpsertRequest(
        @NotBlank String title,
        @NotBlank String source,
        @NotBlank String thumbnail,
        @NotNull @Positive Integer durationSeconds,
        @NotBlank String level,
        @NotBlank String category,
        Boolean popular,
        Boolean isNew,
        @NotBlank String videoUrl,
        String transcript
) {
}
