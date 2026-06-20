package com.llp.backend.controller;

import com.llp.backend.dto.VocabReviewRequest;
import com.llp.backend.dto.VocabReviewResponse;
import com.llp.backend.dto.VocabWordDto;
import com.llp.backend.security.AuthenticatedUserProvider;
import com.llp.backend.service.VocabService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vocab")
@RequiredArgsConstructor
public class VocabController {

    private final VocabService vocabService;
    private final AuthenticatedUserProvider userProvider;

    @GetMapping
    public List<VocabWordDto> all() {
        return vocabService.allWords(userProvider.getCurrentUser());
    }

    @GetMapping("/due")
    public List<VocabWordDto> due() {
        return vocabService.dueWords(userProvider.getCurrentUser());
    }

    @PostMapping("/review")
    public VocabReviewResponse review(@Valid @RequestBody VocabReviewRequest request) {
        return vocabService.review(userProvider.getCurrentUser(), request);
    }
}
