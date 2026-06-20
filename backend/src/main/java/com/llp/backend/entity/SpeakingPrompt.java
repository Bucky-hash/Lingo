package com.llp.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "speaking_prompt")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpeakingPrompt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @Column(nullable = false)
    private String ipa;

    @Enumerated(EnumType.STRING)
    private Level level;
}
