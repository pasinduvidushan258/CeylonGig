
package com.example.order_service;

import com.example.order_service.model.Order;
import com.example.order_service.model.OrderStatus;
import com.example.order_service.model.vo.GigSnapshot;
import com.example.order_service.model.vo.Money;
import com.example.order_service.model.vo.SelectedAddon;
import com.example.order_service.repository.OrderRepository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class OrderServiceApplicationTests {

    @Autowired
    private OrderRepository orderRepository;

    @Test
    void contextLoads() {
    }

    @Test
    void shouldSaveAndRetrieveOrderFromMongoDB() {

        String uniqueId = UUID.randomUUID().toString();
        Instant now = Instant.now();

        Order order = Order.create(
                "test-buyer-" + uniqueId,
                "test-seller-" + uniqueId,
                "test-key-" + uniqueId,
                new GigSnapshot(
                        "test-gig-001",
                        "MongoDB Integration Test Gig",
                        "https://example.com/test.jpg"
                ),
                List.of(
                        new SelectedAddon(
                                "addon-test",
                                "Extra revision",
                                new BigDecimal("250.00"),
                                1
                        )
                ),
                "MongoDB integration test order",
                Money.lkr(new BigDecimal("1500.00")),
                Money.lkr(new BigDecimal("1750.00")),
                now,
                now.plus(3, ChronoUnit.DAYS)
        );

        Order savedOrder = orderRepository.save(order);

        assertNotNull(savedOrder.getId());


            Order retrievedOrder = orderRepository
                    .findById(savedOrder.getId())
                    .orElseThrow();

            assertEquals(savedOrder.getId(), retrievedOrder.getId());
            assertEquals(savedOrder.getBuyerId(), retrievedOrder.getBuyerId());
            assertEquals(
                    OrderStatus.PENDING_PAYMENT,
                    retrievedOrder.getStatus()
            );
            assertEquals(
                    "MongoDB Integration Test Gig",
                    retrievedOrder.getGig().title()
            );


    }
}
