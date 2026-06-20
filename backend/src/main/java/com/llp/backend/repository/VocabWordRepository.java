package com.llp.backend.repository;

import com.llp.backend.entity.VocabWord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VocabWordRepository extends JpaRepository<VocabWord, Long> {
}
