package com.llp.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "speaking_attempt")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpeakingAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prompt_id", nullable = false)
    private SpeakingPrompt prompt;

    @Column(nullable = false)
    private Integer pronunciationScore;

    private String audioUrl;

    @Column(nullable = false)
    private Instant createdAt;
}
