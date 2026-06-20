package com.llp.backend.dto;

public record UpdateProfileRequest(
        String displayName,
        String avatarUrl,
        String currentLevel
) {
}
