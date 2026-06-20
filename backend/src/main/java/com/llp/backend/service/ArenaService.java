package com.llp.backend.service;

import com.llp.backend.dto.LeaderboardEntryDto;
import com.llp.backend.entity.User;
import com.llp.backend.entity.UserProgress;
import com.llp.backend.repository.UserProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ArenaService {

    private final UserProgressRepository userProgressRepository;

    public List<LeaderboardEntryDto> leaderboard(User currentUser) {
        List<UserProgress> ranked = userProgressRepository.findAllByOrderByXpDesc();
        List<LeaderboardEntryDto> result = new java.util.ArrayList<>();
        int rank = 1;
        for (UserProgress progress : ranked) {
            boolean isYou = currentUser != null && progress.getUser().getId().equals(currentUser.getId());
            result.add(new LeaderboardEntryDto(rank, progress.getUser().getDisplayName(), progress.getXp(), isYou));
            rank++;
        }
        return result;
    }

    public int rankOf(User user) {
        List<UserProgress> ranked = userProgressRepository.findAllByOrderByXpDesc();
        for (int i = 0; i < ranked.size(); i++) {
            if (ranked.get(i).getUser().getId().equals(user.getId())) {
                return i + 1;
            }
        }
        return ranked.size() + 1;
    }

    public int totalParticipants() {
        return userProgressRepository.findAllByOrderByXpDesc().size();
    }
}
