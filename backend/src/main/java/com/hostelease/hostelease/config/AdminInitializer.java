
package com.hostelease.hostelease.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.hostelease.hostelease.entity.Role;
import com.hostelease.hostelease.entity.User;
import com.hostelease.hostelease.repository.UserRepository;

@Configuration
public class AdminInitializer {

    @Value("${app.admin.username:}")
    private String adminUsername;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Bean
    public CommandLineRunner createInitialAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (userRepository.existsByRole(Role.ADMIN)) {
                System.out.println("Admin account already exists.");
                return;
            }

            if (adminUsername.isBlank() || adminPassword.isBlank()) {
                throw new IllegalStateException(
                    "Initial Admin credentials are not configured."
                );
            }

            User admin = new User();
            admin.setUsername(adminUsername);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            admin.setActive(true);

            userRepository.save(admin);

            System.out.println("Initial Admin account created successfully.");
        };
    }
}
