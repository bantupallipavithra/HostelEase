
package com.hostelease.hostelease.controller;

import org.springframework.security.core.Authentication;
// import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hostelease.hostelease.dto.StudentDashboardResponse;
import com.hostelease.hostelease.service.StudentDashboardService;

@RestController
@RequestMapping("/api/student/dashboard")
// @CrossOrigin(origins = "http://127.0.0.1:5500")
public class StudentDashboardController {

    private final StudentDashboardService dashboardService;

    public StudentDashboardController(
            StudentDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public StudentDashboardResponse getDashboard(
            Authentication authentication) {

        String username = authentication.getName();

        return dashboardService.getDashboardData(username);
    }
}
