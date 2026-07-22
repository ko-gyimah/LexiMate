package com.leximate.payment.payment;

import com.leximate.payment.payment.dto.InitializeRequest;
import com.leximate.payment.payment.dto.InitializeResponse;
import com.leximate.payment.payment.dto.VerifyRequest;
import com.leximate.payment.subscription.dto.SubscriptionStatusResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/initialize")
    public InitializeResponse initialize(@AuthenticationPrincipal UUID userId,
                                          @Valid @RequestBody InitializeRequest request) {
        return paymentService.initialize(userId, request);
    }

    @PostMapping("/verify")
    public SubscriptionStatusResponse verify(@AuthenticationPrincipal UUID userId,
                                              @Valid @RequestBody VerifyRequest request) {
        return paymentService.verify(userId, request.reference());
    }

    @PostMapping("/webhook")
    public void webhook(@RequestHeader("x-paystack-signature") String signature,
                         @RequestBody String rawBody) {
        paymentService.handleWebhook(rawBody, signature);
    }

    @GetMapping("/subscription")
    public SubscriptionStatusResponse subscription(@AuthenticationPrincipal UUID userId) {
        return paymentService.getStatus(userId);
    }
}
