package com.llp.backend.service;

import com.llp.backend.dto.SubscribeRequest;
import com.llp.backend.dto.SubscriptionResponse;
import com.llp.backend.entity.Plan;
import com.llp.backend.entity.Subscription;
import com.llp.backend.entity.User;
import com.llp.backend.exception.BadRequestException;
import com.llp.backend.repository.SubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class PaywallService {

    private final SubscriptionRepository subscriptionRepository;

    public SubscriptionResponse current(User user) {
        Subscription subscription = subscriptionRepository.findByUser(user)
                .orElseGet(() -> defaultFreeSubscription(user));
        return toDto(subscription);
    }

    @Transactional
    public SubscriptionResponse subscribe(User user, SubscribeRequest request) {
        Plan plan;
        try {
            plan = Plan.valueOf(request.plan());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Unknown plan: " + request.plan());
        }

        Subscription subscription = subscriptionRepository.findByUser(user)
                .orElseGet(() -> Subscription.builder().user(user).build());

        subscription.setPlan(plan);
        subscription.setActive(true);
        subscription.setStartedAt(Instant.now());
        subscription.setExpiresAt(plan == Plan.PREMIUM_YEARLY
                ? Instant.now().plus(365, ChronoUnit.DAYS)
                : plan == Plan.PREMIUM_MONTHLY
                ? Instant.now().plus(30, ChronoUnit.DAYS)
                : null);

        return toDto(subscriptionRepository.save(subscription));
    }

    @Transactional
    public SubscriptionResponse cancel(User user) {
        Subscription subscription = subscriptionRepository.findByUser(user)
                .orElseThrow(() -> new BadRequestException("No active subscription"));
        subscription.setPlan(Plan.FREE);
        subscription.setActive(true);
        subscription.setExpiresAt(null);
        return toDto(subscriptionRepository.save(subscription));
    }

    private Subscription defaultFreeSubscription(User user) {
        Subscription subscription = Subscription.builder()
                .user(user)
                .plan(Plan.FREE)
                .active(true)
                .startedAt(Instant.now())
                .build();
        return subscriptionRepository.save(subscription);
    }

    private SubscriptionResponse toDto(Subscription s) {
        return new SubscriptionResponse(s.getPlan().name(), s.getActive(), s.getStartedAt(), s.getExpiresAt());
    }
}
