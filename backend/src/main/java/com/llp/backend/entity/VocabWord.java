package com.llp.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@Table(name = "vocab_word")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VocabWord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String word;

    @Column(nullable = false)
    private String ipa;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String definition;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String example;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_video_id")
    private Video sourceVideo;

    @ElementCollection
    @CollectionTable(name = "vocab_distractor", joinColumns = @JoinColumn(name = "vocab_word_id"))
    @Column(name = "distractor")
    private List<String> distractors;
}
