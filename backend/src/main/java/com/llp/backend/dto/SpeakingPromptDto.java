package com.llp.backend.dto;

public record SpeakingPromptDto(
        Long id,
        String text,
        String ipa,
        String level
) {
}
