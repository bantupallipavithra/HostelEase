
package com.hostelease.hostelease.controller;

// import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hostelease.hostelease.dto.AdminDashboardResponse;
import com.hostelease.hostelease.service.AdminDashboardService;

@RestController
@RequestMapping("/api/dashboard")
// @CrossOrigin(origins = "http://127.0.0.1:5500")
public class AdminDashboardController {

    private final AdminDashboardService dashboardService;

    public AdminDashboardController(AdminDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public AdminDashboardResponse getDashboardData() {
        return dashboardService.getDashboardData();
    }
}
