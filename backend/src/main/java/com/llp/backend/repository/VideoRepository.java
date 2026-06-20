package com.llp.backend.repository;

import com.llp.backend.entity.Category;
import com.llp.backend.entity.Level;
import com.llp.backend.entity.Video;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface VideoRepository extends JpaRepository<Video, Long>, JpaSpecificationExecutor<Video> {
    java.util.List<Video> findByLevel(Level level);
    java.util.List<Video> findByCategory(Category category);
    java.util.List<Video> findByPopularTrue();
    java.util.List<Video> findByIsNewTrue();
}
