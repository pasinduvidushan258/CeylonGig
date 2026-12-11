package com.example.order_service.service;

import com.example.order_service.client.GigClient;
import com.example.order_service.client.GigDetails;
import com.example.order_service.dto.CreateOrderRequest;
import com.example.order_service.dto.ApproveRequest;
import com.example.order_service.dto.DeliverRequest;
import com.example.order_service.dto.RevisionBody;
import com.example.order_service.exception.OrderException;
import com.example.order_service.model.Order;
import com.example.order_service.model.vo.GigSnapshot;
import com.example.order_service.model.vo.Money;
import com.example.order_service.model.vo.SelectedAddon;
import com.example.order_service.model.vo.Deliverable;
import com.example.order_service.model.vo.RevisionRequest;
import com.example.order_service.repository.OrderRepository;
import com.example.order_service.security.CurrentUser;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final GigClient gigClient;

    // CREATE ORDER
    public Order createOrder(
            CurrentUser user,
            String idempotencyKey,
            CreateOrderRequest req) {

        if (!user.isBuyer()) {
            throw new OrderException(
                    HttpStatus.FORBIDDEN,
                    "ORDER_403",
                    "Only buyers can create orders"
            );
        }

        Optional<Order> existing =
                orderRepository.findByBuyerIdAndIdempotencyKey(
                        user.userId(),
                        idempotencyKey
                );

        if (existing.isPresent()) {
            return existing.get();
        }

        GigDetails gig = gigClient.getGig(req.gigId());

        if (gig.sellerId().equals(user.userId())) {
            throw new OrderException(
                    HttpStatus.BAD_REQUEST,
                    "ORDER_400",
                    "You cannot order your own gig"
            );
        }

        List<String> requested =
                req.selectedAddonIds() == null
                        ? List.of()
                        : req.selectedAddonIds()
                                .stream()
                                .distinct()
                                .toList();

        List<SelectedAddon> selected = new ArrayList<>();

        for (String addonId : requested) {

            GigDetails.AddonInfo info =
                    gig.addons() == null
                            ? null
                            : gig.addons()
                                    .stream()
                                    .filter(a -> a.id().equals(addonId))
                                    .findFirst()
                                    .orElse(null);

            if (info == null) {
                throw new OrderException(
                        HttpStatus.BAD_REQUEST,
                        "ORDER_400",
                        "Unknown addon: " + addonId
                );
            }

            selected.add(
                    new SelectedAddon(
                            info.id(),
                            info.label(),
                            info.extraCost(),
                            info.extraDays()
                    )
            );
        }

        BigDecimal extraCost = selected.stream()
                .map(SelectedAddon::extraCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int extraDays = selected.stream()
                .mapToInt(SelectedAddon::extraDays)
                .sum();

        int totalDays = Math.max(
                1,
                gig.deliveryDays() + extraDays
        );

        Instant now = Instant.now();

        Order order = Order.create(
                user.userId(),
                gig.sellerId(),
                idempotencyKey,
                new GigSnapshot(
                        gig.gigId(),
                        gig.title(),
                        gig.thumbnailUrl()
                ),
                selected,
                req.requirements(),
                Money.lkr(gig.basePrice()),
                Money.lkr(gig.basePrice().add(extraCost)),
                now,
                now.plus(totalDays, ChronoUnit.DAYS)
        );

        try {
            return orderRepository.save(order);

        } catch (DuplicateKeyException e) {
            throw new OrderException(
                    HttpStatus.CONFLICT,
                    "ORDER_409",
                    "Duplicate request is being processed, please retry"
            );
        }
    }

    // SELLER DELIVERS ORDER
    public Order deliver(
            CurrentUser user,
            String orderId,
            DeliverRequest req) {

        Order order = findOrder(orderId);

        requireSellerOf(user, order);

        order.submitDeliverable(
                new Deliverable(
                        req.originalFileUrl(),
                        req.previewUrl(),
                        req.message(),
                        Instant.now()
                )
        );

        return orderRepository.save(order);
    }

    // FIND ORDER
    private Order findOrder(String orderId) {

        return orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderException(
                        HttpStatus.NOT_FOUND,
                        "ORDER_404",
                        "Order not found"
                ));
    }

    // CHECK SELLER OWNERSHIP
    private void requireSellerOf(CurrentUser user, Order order) {

        if (!user.isSeller()
                || !order.getSellerId().equals(user.userId())) {

            throw new OrderException(
                    HttpStatus.FORBIDDEN,
                    "ORDER_403",
                    "Only the seller of this order can do this"
            );
        }
    }

        // BUYER REQUESTS REVISION
    public Order requestRevision(
            CurrentUser user,
            String orderId,
            RevisionBody body) {

        Order order = findOrder(orderId);

        requireBuyerOf(user, order);

        order.requestRevision(
                new RevisionRequest(
                        body.reason(),
                        Instant.now()
                )
        );

        return orderRepository.save(order);
    }

    // BUYER APPROVES ORDER
    public Order approve(
            CurrentUser user,
            String orderId,
            ApproveRequest req) {

        Order order = findOrder(orderId);

        requireBuyerOf(user, order);

        order.approve(
                req.starRating(),
                req.comment(),
                Instant.now()
        );

        return orderRepository.save(order);
    }


    // BUYER / SELLER / ADMIN CANCELS ORDER
    public Order cancel(
            CurrentUser user,
            String orderId,
            String reason) {

        Order order = findOrder(orderId);

        requireParticipant(user, order);

        String by = user.isAdmin()
                ? "ADMIN"
                : order.getBuyerId().equals(user.userId())
                        ? "BUYER"
                        : "SELLER";

        order.cancel(by, reason, Instant.now());

        return orderRepository.save(order);
    }


    // CHECK BUYER OWNERSHIP
    private void requireBuyerOf(CurrentUser user, Order order) {

        if (!user.isBuyer()
                || !order.getBuyerId().equals(user.userId())) {

            throw new OrderException(
                    HttpStatus.FORBIDDEN,
                    "ORDER_403",
                    "Only the buyer of this order can do this"
            );
        }
    }


    // CHECK ORDER PARTICIPANT
    private void requireParticipant(CurrentUser user, Order order) {

        boolean isParticipant =
                order.getBuyerId().equals(user.userId())
                || order.getSellerId().equals(user.userId());

        if (!isParticipant && !user.isAdmin()) {

            throw new OrderException(
                    HttpStatus.FORBIDDEN,
                    "ORDER_403",
                    "You are not a participant of this order"
            );
        }
    }




}
