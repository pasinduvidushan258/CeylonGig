
package com.example.order_service.model;

import com.example.order_service.model.vo.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;


import java.time.Duration;
import com.example.order_service.exception.OrderException;
import org.springframework.http.HttpStatus;


@Getter
@NoArgsConstructor
@Document(collection = "orders")
@CompoundIndex(
    name = "buyer_idempotency_uq",
    def = "{'buyerId': 1, 'idempotencyKey': 1}",
    unique = true
)
public class Order {

    @Id
    private String id;

    @Version
    private Long version;

    @Indexed
    private String buyerId;

    @Indexed
    private String sellerId;

    private String idempotencyKey;

    private GigSnapshot gig;
    private List<SelectedAddon> addons = new ArrayList<>();
    private String requirements;

    private Money basePrice;
    private Money finalPrice;

    private OrderStatus status;
    private OrderTimeline timeline;

    private List<Deliverable> deliverables = new ArrayList<>();
    private List<RevisionRequest> revisions = new ArrayList<>();
    private CancellationDetails cancellation;

    private boolean deliveredOnTime;
    private Integer buyerStarRating;
    private String buyerComment;
    private Instant blindReviewExpiresAt;






public static Order create(
    String buyerId,
    String sellerId,
    String idempotencyKey,
    GigSnapshot gig,
    List<SelectedAddon> addons,
    String requirements,
    Money basePrice,
    Money finalPrice,
    Instant now,
    Instant deadline
) {
    Order o = new Order();

    o.buyerId = buyerId;
    o.sellerId = sellerId;
    o.idempotencyKey = idempotencyKey;
    o.gig = gig;
    o.addons = new ArrayList<>(addons);
    o.requirements = requirements;
    o.basePrice = basePrice;
    o.finalPrice = finalPrice;

    o.status = OrderStatus.PENDING_PAYMENT;

    o.timeline = new OrderTimeline(
        now,
        deadline,
        null,
        null
    );

    return o;

}

public void markPaid() {
    requireStatus(OrderStatus.PENDING_PAYMENT, "mark as paid");

    this.status = OrderStatus.IN_PROGRESS;
}

public void submitDeliverable(Deliverable deliverable) {

    requireStatus(OrderStatus.IN_PROGRESS, "deliver");

    this.deliverables.add(deliverable);

    this.timeline = timeline.withDelivered(
        deliverable.submittedAt()
    );

    this.deliveredOnTime =
        !deliverable.submittedAt().isAfter(timeline.deadlineAt());

    this.status = OrderStatus.DELIVERED;
}


public void requestRevision(RevisionRequest revision) {

    requireStatus(OrderStatus.DELIVERED, "request a revision");

    this.revisions.add(revision);

    this.status = OrderStatus.IN_PROGRESS;
}

public void approve(int starRating, String comment, Instant now) {

    requireStatus(OrderStatus.DELIVERED, "approve");

    this.buyerStarRating = starRating;
    this.buyerComment = comment;

    this.timeline = timeline.withCompleted(now);

    this.blindReviewExpiresAt = now.plus(Duration.ofHours(48));

    this.status = OrderStatus.COMPLETED;
}


public void cancel(String cancelledBy, String reason, Instant now) {

    if (status != OrderStatus.PENDING_PAYMENT &&
            status != OrderStatus.IN_PROGRESS) {

        throw new OrderException(
                HttpStatus.CONFLICT,
                "ORDER_409",
                "Cannot cancel when order status is " + status
        );
    }

    this.cancellation = new CancellationDetails(
            cancelledBy,
            reason,
            now
    );

    this.status = OrderStatus.CANCELLED;
}


public Deliverable latestDeliverable() {

    return deliverables.isEmpty()
            ? null
            : deliverables.get(deliverables.size() - 1);
}

private void requireStatus(OrderStatus expected, String action) {

    if (this.status != expected) {

        throw new OrderException(
                HttpStatus.CONFLICT,
                "ORDER_409",
                "Cannot " + action + " when order status is " + this.status
        );
    }
}

}
