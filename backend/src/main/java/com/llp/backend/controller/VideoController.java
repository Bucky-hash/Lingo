package com.llp.backend.controller;

import com.llp.backend.dto.VideoDto;
import com.llp.backend.dto.VideoUpsertRequest;
import com.llp.backend.entity.Category;
import com.llp.backend.entity.Level;
import com.llp.backend.service.VideoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;

    @GetMapping
    public List<VideoDto> search(
            @RequestParam(required = false) Level level,
            @RequestParam(required = false) Category category,
            @RequestParam(required = false) Integer maxDurationSeconds,
            @RequestParam(required = false) String q
    ) {
        return videoService.search(level, category, maxDurationSeconds, q);
    }

    @GetMapping("/popular")
    public List<VideoDto> popular() {
        return videoService.popular();
    }

    @GetMapping("/new")
    public List<VideoDto> latest() {
        return videoService.latest();
    }

    @GetMapping("/{id}")
    public VideoDto getById(@PathVariable Long id) {
        return videoService.getById(id);
    }

    @PostMapping
    public ResponseEntity<VideoDto> create(@Valid @RequestBody VideoUpsertRequest request) {
        return ResponseEntity.ok(videoService.create(request));
    }

    @PutMapping("/{id}")
    public VideoDto update(@PathVariable Long id, @Valid @RequestBody VideoUpsertRequest request) {
        return videoService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        videoService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
