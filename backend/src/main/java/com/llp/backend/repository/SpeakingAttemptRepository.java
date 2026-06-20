package com.llp.backend.repository;

import com.llp.backend.entity.SpeakingAttempt;
import com.llp.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SpeakingAttemptRepository extends JpaRepository<SpeakingAttempt, Long> {
    List<SpeakingAttempt> findByUserOrderByCreatedAtDesc(User user);

    @org.springframework.data.jpa.repository.Query("select avg(s.pronunciationScore) from SpeakingAttempt s where s.user = :user")
    Double findAveragePronunciationScore(@org.springframework.data.repository.query.Param("user") User user);
}
