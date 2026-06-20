package com.llp.backend.service;

import com.llp.backend.dto.VideoDto;
import com.llp.backend.dto.VideoUpsertRequest;
import com.llp.backend.entity.Category;
import com.llp.backend.entity.Level;
import com.llp.backend.entity.Video;
import com.llp.backend.exception.ResourceNotFoundException;
import com.llp.backend.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;

    public List<VideoDto> search(Level level, Category category, Integer maxDurationSeconds, String query) {
        Specification<Video> spec = Specification.where(null);

        if (level != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("level"), level));
        }
        if (category != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("category"), category));
        }
        if (maxDurationSeconds != null) {
            spec = spec.and((root, q, cb) -> cb.lessThanOrEqualTo(root.get("durationSeconds"), maxDurationSeconds));
        }
        if (query != null && !query.isBlank()) {
            String like = "%" + query.toLowerCase() + "%";
            spec = spec.and((root, q, cb) -> cb.like(cb.lower(root.get("title")), like));
        }

        return videoRepository.findAll(spec).stream().map(this::toDto).toList();
    }

    public VideoDto getById(Long id) {
        return videoRepository.findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found: " + id));
    }

    public Video getEntity(Long id) {
        return videoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found: " + id));
    }

    public List<VideoDto> popular() {
        return videoRepository.findByPopularTrue().stream().map(this::toDto).toList();
    }

    public List<VideoDto> latest() {
        return videoRepository.findByIsNewTrue().stream().map(this::toDto).toList();
    }

    @Transactional
    public VideoDto create(VideoUpsertRequest request) {
        Video video = Video.builder()
                .title(request.title())
                .source(request.source())
                .thumbnail(request.thumbnail())
                .durationSeconds(request.durationSeconds())
                .level(Level.valueOf(request.level()))
                .category(mapCategory(request.category()))
                .popular(Boolean.TRUE.equals(request.popular()))
                .isNew(Boolean.TRUE.equals(request.isNew()))
                .videoUrl(request.videoUrl())
                .transcript(request.transcript())
                .build();
        return toDto(videoRepository.save(video));
    }

    @Transactional
    public VideoDto update(Long id, VideoUpsertRequest request) {
        Video video = getEntity(id);
        video.setTitle(request.title());
        video.setSource(request.source());
        video.setThumbnail(request.thumbnail());
        video.setDurationSeconds(request.durationSeconds());
        video.setLevel(Level.valueOf(request.level()));
        video.setCategory(mapCategory(request.category()));
        video.setPopular(Boolean.TRUE.equals(request.popular()));
        video.setIsNew(Boolean.TRUE.equals(request.isNew()));
        video.setVideoUrl(request.videoUrl());
        video.setTranscript(request.transcript());
        return toDto(videoRepository.save(video));
    }

    @Transactional
    public void delete(Long id) {
        if (!videoRepository.existsById(id)) {
            throw new ResourceNotFoundException("Video not found: " + id);
        }
        videoRepository.deleteById(id);
    }

    private Category mapCategory(String raw) {
        for (Category c : Category.values()) {
            if (c.name().equalsIgnoreCase(raw) || c.getLabel().equalsIgnoreCase(raw)) {
                return c;
            }
        }
        throw new ResourceNotFoundException("Unknown category: " + raw);
    }

    private VideoDto toDto(Video v) {
        return new VideoDto(
                v.getId(),
                v.getTitle(),
                v.getSource(),
                v.getThumbnail(),
                v.getDurationSeconds(),
                v.getLevel().name(),
                v.getCategory().getLabel(),
                v.getPopular(),
                v.getIsNew(),
                v.getVideoUrl()
        );
    }
}
