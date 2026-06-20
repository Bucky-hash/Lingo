package com.llp.backend.dto;

public record SpeakingResultDto(
        Long attemptId,
        Integer pronunciationScore,
        String feedback,
        Integer xpAwarded
) {
}
