package com.llp.backend.service;

import com.llp.backend.entity.DailyActivity;
import com.llp.backend.entity.League;
import com.llp.backend.entity.User;
import com.llp.backend.entity.UserProgress;
import com.llp.backend.repository.DailyActivityRepository;
import com.llp.backend.repository.UserProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class ProgressService {

    private final UserProgressRepository userProgressRepository;
    private final DailyActivityRepository dailyActivityRepository;

    @Transactional
    public UserProgress getOrCreate(User user) {
        return userProgressRepository.findByUser(user).orElseGet(() -> {
            UserProgress progress = UserProgress.builder()
                    .user(user)
                    .xp(0)
                    .streak(0)
                    .league(League.BRONZE)
                    .build();
            return userProgressRepository.save(progress);
        });
    }

    @Transactional
    public UserProgress addXp(User user, int amount) {
        UserProgress progress = getOrCreate(user);
        progress.setXp(progress.getXp() + amount);
        progress.setLeague(resolveLeague(progress.getXp()));
        recordActivityToday(user);
        updateStreak(progress);
        return userProgressRepository.save(progress);
    }

    private void updateStreak(UserProgress progress) {
        LocalDate today = LocalDate.now();
        LocalDate last = progress.getLastActivityDate();
        if (last == null) {
            progress.setStreak(1);
        } else if (last.equals(today)) {
            return;
        } else if (last.equals(today.minusDays(1))) {
            progress.setStreak(progress.getStreak() + 1);
        } else {
            progress.setStreak(1);
        }
        progress.setLastActivityDate(today);
    }

    @Transactional
    public void recordActivityToday(User user) {
        LocalDate today = LocalDate.now();
        dailyActivityRepository.findByUserAndActivityDate(user, today)
                .ifPresentOrElse(
                        activity -> activity.setDone(true),
                        () -> dailyActivityRepository.save(DailyActivity.builder()
                                .user(user)
                                .activityDate(today)
                                .done(true)
                                .build())
                );
    }

    private League resolveLeague(int xp) {
        if (xp >= 4000) return League.CROWN;
        if (xp >= 2500) return League.SAPPHIRE;
        if (xp >= 1500) return League.GOLD;
        if (xp >= 600) return League.SILVER;
        return League.BRONZE;
    }
}
