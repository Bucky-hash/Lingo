package com.llp.backend.controller;

import com.llp.backend.dto.ProfileResponse;
import com.llp.backend.dto.UpdateProfileRequest;
import com.llp.backend.security.AuthenticatedUserProvider;
import com.llp.backend.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final AuthenticatedUserProvider userProvider;

    @GetMapping
    public ProfileResponse get() {
        return profileService.build(userProvider.getCurrentUser());
    }

    @PatchMapping
    public ProfileResponse update(@RequestBody UpdateProfileRequest request) {
        return profileService.update(userProvider.getCurrentUser(), request);
    }
}
