package com.eazybyts.stocksim.user.service;

import com.eazybyts.stocksim.user.dto.DepositDto;
import com.eazybyts.stocksim.user.dto.UserProfileDto;
import com.eazybyts.stocksim.user.model.User;
import com.eazybyts.stocksim.user.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Slf4j
@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerUser(String email, String rawPassword) {
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already in use.");
        }

        User newUser = new User();
        newUser.setEmail(email);
        newUser.setPassword(passwordEncoder.encode(rawPassword)); // 🔐 BCrypt hash
        newUser.setRegistrationDate(LocalDateTime.now());
        log.info("user registered");

        return userRepository.save(newUser);
    }

    public User loginUser(String email, String rawPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        return user;
    }

    public void depositToAccount(Long userId, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Deposit amount must be positive");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        BigDecimal currentBalance = user.getCashBalance() != null ? user.getCashBalance() : BigDecimal.ZERO;
        user.setCashBalance(currentBalance.add(amount));
        userRepository.save(user);
    }

    public UserProfileDto getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserProfileDto dto = new UserProfileDto();
        dto.setUserId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setName(user.getUserName());
        dto.setBalance(user.getCashBalance());
        return dto;
    }

}