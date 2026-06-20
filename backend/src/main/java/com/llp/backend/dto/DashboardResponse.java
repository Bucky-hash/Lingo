package com.llp.backend.dto;

import java.util.List;

public record DashboardResponse(
        Integer streak,
        String league,
        Integer leagueRank,
        Integer leagueTotal,
        List<DayActivityDto> weeklyActivity,
        VideoDto resumeVideo,
        Long wordsSaved,
        Long lessonsThisWeek,
        Double avgPronunciation
) {
    public record DayActivityDto(String day, Boolean done) {
    }
}
