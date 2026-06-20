package com.llp.backend.repository;

import com.llp.backend.entity.User;
import com.llp.backend.entity.UserVocabProgress;
import com.llp.backend.entity.VocabWord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface UserVocabProgressRepository extends JpaRepository<UserVocabProgress, Long> {
    Optional<UserVocabProgress> findByUserAndVocabWord(User user, VocabWord vocabWord);
    List<UserVocabProgress> findByUserAndDueAtBefore(User user, Instant instant);
    List<UserVocabProgress> findByUser(User user);
    long countByUserAndMasteredTrue(User user);
}
