package com.llp.backend.controller;

import com.llp.backend.dto.SpeakingPromptDto;
import com.llp.backend.dto.SpeakingResultDto;
import com.llp.backend.dto.SpeakingSubmissionRequest;
import com.llp.backend.security.AuthenticatedUserProvider;
import com.llp.backend.service.SpeakingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/speaking")
@RequiredArgsConstructor
public class SpeakingController {

    private final SpeakingService speakingService;
    private final AuthenticatedUserProvider userProvider;

    @GetMapping("/prompts")
    public List<SpeakingPromptDto> prompts() {
        return speakingService.prompts();
    }

    @PostMapping("/submit")
    public SpeakingResultDto submit(@Valid @RequestBody SpeakingSubmissionRequest request) {
        return speakingService.submit(userProvider.getCurrentUser(), request);
    }
}
