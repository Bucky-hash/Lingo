package com.llp.backend.controller;

import com.llp.backend.dto.DashboardResponse;
import com.llp.backend.security.AuthenticatedUserProvider;
import com.llp.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final AuthenticatedUserProvider userProvider;

    @GetMapping
    public DashboardResponse get() {
        return dashboardService.build(userProvider.getCurrentUser());
    }
}
