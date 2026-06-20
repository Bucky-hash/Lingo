package com.llp.backend.repository;

import com.llp.backend.entity.DailyActivity;
import com.llp.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyActivityRepository extends JpaRepository<DailyActivity, Long> {
    List<DailyActivity> findByUserAndActivityDateBetweenOrderByActivityDateAsc(User user, LocalDate start, LocalDate end);
    Optional<DailyActivity> findByUserAndActivityDate(User user, LocalDate date);
}
