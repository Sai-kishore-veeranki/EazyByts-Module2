package com.eazybyts.stocksim.user.controller;

import com.eazybyts.stocksim.user.dto.DepositDto;
import com.eazybyts.stocksim.user.dto.UserProfileDto;
import com.eazybyts.stocksim.user.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/users")
public class UserController {


    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }


    @PatchMapping("/deposit")
    public ResponseEntity<String> deposit(@RequestBody DepositDto request) {
        userService.depositToAccount(request.getUserId(), request.getAmount());
        return ResponseEntity.ok("Deposit successful");
    }

    @GetMapping("/profile/{userId}")
    public ResponseEntity<UserProfileDto> getProfile(@PathVariable Long userId) {
        UserProfileDto profile = userService.getUserProfile(userId);
        return ResponseEntity.ok(profile);
    }
}
