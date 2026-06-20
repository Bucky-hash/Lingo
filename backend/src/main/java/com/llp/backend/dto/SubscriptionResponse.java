package com.llp.backend.dto;

import java.time.Instant;

public record SubscriptionResponse(
        String plan,
        Boolean active,
        Instant startedAt,
        Instant expiresAt
) {
}
