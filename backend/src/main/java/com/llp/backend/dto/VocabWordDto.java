package com.llp.backend.dto;

import java.util.List;

public record VocabWordDto(
        Long id,
        String word,
        String ipa,
        String definition,
        String example,
        String sourceVideo,
        List<String> distractors,
        Boolean due,
        Boolean mastered
) {
}
