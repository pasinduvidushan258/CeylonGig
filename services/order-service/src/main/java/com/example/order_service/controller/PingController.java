package com.example.order_service.controller;
import com.example.order_service.common.ApiResponse;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/v1/orders")
public class PingController {
@GetMapping("/ping")
public ApiResponse<String> ping() {
return ApiResponse.ok("order-service is running", "pong");
}
}