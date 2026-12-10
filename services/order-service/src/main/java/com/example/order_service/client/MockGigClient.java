
package com.example.order_service.client;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@Profile("mock")
public class MockGigClient implements GigClient {

    @Override
    public GigDetails getGig(String gigId) {
        return new GigDetails(
                gigId,
                "Logo Design (Dark & Gold)",
                "https://example.com/thumb.png",
                "67002b001122334455667722",
                new BigDecimal("10000.00"),
                5,
                List.of(
                        new GigDetails.AddonInfo(
                                "addon_source_file",
                                "Source File",
                                new BigDecimal("3000.00"),
                                0
                        ),
                        new GigDetails.AddonInfo(
                                "addon_express_2days",
                                "Express 2 Days",
                                new BigDecimal("2000.00"),
                                -3
                        )
                )
        );
    }
}
