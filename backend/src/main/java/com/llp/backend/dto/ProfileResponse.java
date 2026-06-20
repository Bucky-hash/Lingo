package com.llp.backend.dto;

public record ProfileResponse(
        Long userId,
        String email,
        String displayName,
        String avatarUrl,
        String currentLevel,
        Integer xp,
        Integer streak,
        String league,
        Long wordsMastered,
        Long speakingAttempts,
        Double avgPronunciation,
        String plan,
        Boolean premium
) {
}
