package com.llp.backend.controller;

import com.llp.backend.dto.LeaderboardEntryDto;
import com.llp.backend.security.AuthenticatedUserProvider;
import com.llp.backend.service.ArenaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/arena")
@RequiredArgsConstructor
public class ArenaController {

    private final ArenaService arenaService;
    private final AuthenticatedUserProvider userProvider;

    @GetMapping("/leaderboard")
    public List<LeaderboardEntryDto> leaderboard() {
        return arenaService.leaderboard(userProvider.getCurrentUser());
    }
}
