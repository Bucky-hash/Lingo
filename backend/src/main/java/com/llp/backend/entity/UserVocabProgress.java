package com.llp.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "user_vocab_progress", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "vocab_word_id"}))
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserVocabProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vocab_word_id", nullable = false)
    private VocabWord vocabWord;

    @Column(nullable = false)
    private Integer repetitions;

    @Column(nullable = false)
    private Double easeFactor;

    @Column(nullable = false)
    private Integer intervalDays;

    @Column(nullable = false)
    private Instant dueAt;

    @Column(nullable = false)
    private Boolean mastered;

    private Instant lastReviewedAt;
}
