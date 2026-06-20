package com.llp.backend.dto;

public record LeaderboardEntryDto(
        Integer rank,
        String name,
        Integer xp,
        Boolean isYou
) {
}
