package com.llp.backend.service;

import com.llp.backend.dto.DashboardResponse;
import com.llp.backend.dto.VideoDto;
import com.llp.backend.entity.DailyActivity;
import com.llp.backend.entity.User;
import com.llp.backend.entity.UserProgress;
import com.llp.backend.repository.DailyActivityRepository;
import com.llp.backend.repository.SpeakingAttemptRepository;
import com.llp.backend.repository.UserVocabProgressRepository;
import com.llp.backend.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProgressService progressService;
    private final ArenaService arenaService;
    private final DailyActivityRepository dailyActivityRepository;
    private final VideoRepository videoRepository;
    private final UserVocabProgressRepository vocabProgressRepository;
    private final SpeakingAttemptRepository speakingAttemptRepository;

    public DashboardResponse build(User user) {
        UserProgress progress = progressService.getOrCreate(user);

        LocalDate today = LocalDate.now();
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        LocalDate sunday = monday.plusDays(6);

        List<DailyActivity> activities = dailyActivityRepository
                .findByUserAndActivityDateBetweenOrderByActivityDateAsc(user, monday, sunday);
        Map<LocalDate, Boolean> doneByDate = activities.stream()
                .collect(java.util.stream.Collectors.toMap(DailyActivity::getActivityDate, DailyActivity::getDone));

        List<DashboardResponse.DayActivityDto> weekly = new java.util.ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = monday.plusDays(i);
            String label = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            weekly.add(new DashboardResponse.DayActivityDto(label, doneByDate.getOrDefault(day, false)));
        }

        VideoDto resumeVideo = videoRepository.findAll().stream()
                .findFirst()
                .map(v -> new VideoDto(
                        v.getId(), v.getTitle(), v.getSource(), v.getThumbnail(),
                        v.getDurationSeconds(), v.getLevel().name(), v.getCategory().getLabel(),
                        v.getPopular(), v.getIsNew(), v.getVideoUrl()))
                .orElse(null);

        long wordsSaved = vocabProgressRepository.findByUser(user).size();
        long lessonsThisWeek = activities.stream().filter(DailyActivity::getDone).count();
        double avgPronunciation = Optional.ofNullable(speakingAttemptRepository.findAveragePronunciationScore(user)).orElse(0.0);

        int rank = arenaService.rankOf(user);
        int total = arenaService.totalParticipants();

        return new DashboardResponse(
                progress.getStreak(),
                progress.getLeague().name(),
                rank,
                total,
                weekly,
                resumeVideo,
                wordsSaved,
                lessonsThisWeek,
                Math.round(avgPronunciation * 10.0) / 10.0
        );
    }
}
