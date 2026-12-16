
package com.hostelease.hostelease.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtAuthenticationFilter;

        public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
                this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public AuthenticationManager authenticationManager(
                        AuthenticationConfiguration configuration) throws Exception {
                return configuration.getAuthenticationManager();
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                http
                                .cors(Customizer.withDefaults())

                                .csrf(csrf -> csrf.disable())

                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                                .authorizeHttpRequests(auth -> auth

                                                // Public endpoints
                                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                                                .requestMatchers("/api/auth/register").permitAll()
                                                .requestMatchers("/api/auth/login").permitAll()

                                                // Admin dashboard
                                                .requestMatchers("/api/dashboard/**").hasRole("ADMIN")

                                                // Student dashboard
                                                .requestMatchers("/api/student/dashboard/**").hasRole("STUDENT")

                                                // Student profile
                                                .requestMatchers("/api/students/me").hasRole("STUDENT")
                                                .requestMatchers("/api/students/**").hasRole("ADMIN")

                                                // Room management
                                                .requestMatchers("/api/rooms/**").hasRole("ADMIN")

                                                // Complaint Management

                                                // Student: Submit and view own complaints
                                                .requestMatchers(HttpMethod.GET, "/api/complaints/my")
                                                .hasRole("STUDENT")
                                                .requestMatchers(HttpMethod.POST, "/api/complaints/my")
                                                .hasRole("STUDENT")

                                                // Admin: View and manage complaints
                                                .requestMatchers(HttpMethod.GET, "/api/complaints").hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.GET, "/api/complaints/*").hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.PUT, "/api/complaints/*").hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.PATCH, "/api/complaints/*/status")
                                                .hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.DELETE, "/api/complaints/*")
                                                .hasRole("ADMIN")

                                                // Room allocation
                                                // Student: View only their own allocation information
                                                .requestMatchers(HttpMethod.GET,
                                                                "/api/room-allocations/my",
                                                                "/api/room-allocations/my/**")
                                                .hasRole("STUDENT")

                                                // Admin: Allocate and vacate rooms
                                                .requestMatchers(HttpMethod.POST, "/api/room-allocations/**")
                                                .hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.PATCH, "/api/room-allocations/**")
                                                .hasRole("ADMIN")

                                                // Admin: View room and student allocation records
                                                .requestMatchers(HttpMethod.GET, "/api/room-allocations/room/**")
                                                .hasRole("ADMIN")
                                                .requestMatchers(HttpMethod.GET, "/api/room-allocations/student/**")
                                                .hasRole("ADMIN")

                                                // Student: View own allocation history and current allocation
                                                .requestMatchers(HttpMethod.GET, "/api/room-allocations/student/**")
                                                .hasRole("STUDENT")

                                                // All other endpoints require authentication
                                                .anyRequest().authenticated())

                                .formLogin(form -> form.disable())
                                .httpBasic(basic -> basic.disable())

                                .addFilterBefore(
                                                jwtAuthenticationFilter,
                                                UsernamePasswordAuthenticationFilter.class)

                                .logout(logout -> logout.disable());

                return http.build();
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {

                CorsConfiguration configuration = new CorsConfiguration();

                List<String> allowedOrigins = new ArrayList<>();

                // Local frontend
                // allowedOrigins.add("http://localhost:5173");
                // allowedOrigins.add("http://127.0.0.1:5500");

                // Deployed frontend
                String frontendUrl = System.getenv("FRONTEND_URL");

                if (frontendUrl != null && !frontendUrl.isBlank()) {
                        allowedOrigins.add(frontendUrl);
                }

                configuration.setAllowedOrigins(allowedOrigins);

                configuration.setAllowedMethods(
                                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

                configuration.setAllowedHeaders(
                                List.of("Content-Type", "Authorization"));

                configuration.setAllowCredentials(false);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

                source.registerCorsConfiguration("/**", configuration);

                return source;
        }

}
