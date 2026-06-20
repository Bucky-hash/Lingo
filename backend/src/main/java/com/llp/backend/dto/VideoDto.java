package com.llp.backend.dto;

public record VideoDto(
        Long id,
        String title,
        String source,
        String thumbnail,
        Integer durationSeconds,
        String level,
        String category,
        Boolean popular,
        Boolean isNew,
        String videoUrl
) {
}
