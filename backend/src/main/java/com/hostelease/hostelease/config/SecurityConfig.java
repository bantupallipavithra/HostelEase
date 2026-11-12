
package com.hostelease.hostelease.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            SecurityContextRepository securityContextRepository) throws Exception {

        http
            .cors(Customizer.withDefaults())

            .csrf(Customizer.withDefaults())

            .securityContext(context -> context
                .securityContextRepository(securityContextRepository))

            .authorizeHttpRequests(auth -> auth

                // Public endpoints
                .requestMatchers("/api/auth/register").permitAll()
                .requestMatchers("/api/auth/login").permitAll()
                .requestMatchers("/api/auth/csrf").permitAll()

                // Dashboard - ADMIN only
                .requestMatchers("/api/dashboard/**").hasRole("ADMIN")

                // Student management - ADMIN only
                .requestMatchers("/api/students/**").hasRole("ADMIN")

                // Room management - ADMIN only
                .requestMatchers("/api/rooms/**").hasRole("ADMIN")

                // Students and admins can view their own complaints
                .requestMatchers(HttpMethod.GET, "/api/complaints/my").authenticated()

                // Only STUDENT can submit complaints through /my
                .requestMatchers(HttpMethod.POST, "/api/complaints/my").hasRole("STUDENT")

                // Only ADMIN can view all complaints
                .requestMatchers(HttpMethod.GET, "/api/complaints").hasRole("ADMIN")

                // Only ADMIN can view a complaint by ID
                .requestMatchers(HttpMethod.GET, "/api/complaints/*").hasRole("ADMIN")

                // Only ADMIN can use the existing student-ID complaint endpoint
                .requestMatchers(HttpMethod.POST, "/api/complaints/student/*").hasRole("ADMIN")

                // Only ADMIN can update complaints
                .requestMatchers(HttpMethod.PUT, "/api/complaints/*").hasRole("ADMIN")

                // Only ADMIN can update complaint status
                .requestMatchers(HttpMethod.PATCH, "/api/complaints/*/status").hasRole("ADMIN")

                // Only ADMIN can delete complaints
                .requestMatchers(HttpMethod.DELETE, "/api/complaints/*").hasRole("ADMIN")

                // Allocation - ADMIN only
                .requestMatchers("/api/allocations/**").hasRole("ADMIN")

                // All other requests require authentication
                .anyRequest().authenticated()
            )

            .formLogin(form -> form.disable())

            .httpBasic(basic -> basic.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))

            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .invalidateHttpSession(true)
                .clearAuthentication(true)
                .deleteCookies("JSESSIONID"));

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
            List.of("http://127.0.0.1:5500"));

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        configuration.setAllowedHeaders(
            List.of("Content-Type", "X-CSRF-TOKEN"));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }
}
