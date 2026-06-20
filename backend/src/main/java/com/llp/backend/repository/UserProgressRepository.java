package com.llp.backend.repository;

import com.llp.backend.entity.User;
import com.llp.backend.entity.UserProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserProgressRepository extends JpaRepository<UserProgress, Long> {
    Optional<UserProgress> findByUser(User user);
    List<UserProgress> findAllByOrderByXpDesc();
}
