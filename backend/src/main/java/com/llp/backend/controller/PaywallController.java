package com.llp.backend.controller;

import com.llp.backend.dto.SubscribeRequest;
import com.llp.backend.dto.SubscriptionResponse;
import com.llp.backend.security.AuthenticatedUserProvider;
import com.llp.backend.service.PaywallService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/paywall")
@RequiredArgsConstructor
public class PaywallController {

    private final PaywallService paywallService;
    private final AuthenticatedUserProvider userProvider;

    @GetMapping("/subscription")
    public SubscriptionResponse current() {
        return paywallService.current(userProvider.getCurrentUser());
    }

    @PostMapping("/subscribe")
    public SubscriptionResponse subscribe(@Valid @RequestBody SubscribeRequest request) {
        return paywallService.subscribe(userProvider.getCurrentUser(), request);
    }

    @PostMapping("/cancel")
    public SubscriptionResponse cancel() {
        return paywallService.cancel(userProvider.getCurrentUser());
    }
}
