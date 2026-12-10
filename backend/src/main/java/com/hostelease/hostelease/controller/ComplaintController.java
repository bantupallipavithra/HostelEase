
package com.hostelease.hostelease.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.hostelease.hostelease.dto.AdminComplaintResponse;
import com.hostelease.hostelease.dto.ComplaintRequest;
import com.hostelease.hostelease.dto.StudentComplaintResponse;
import com.hostelease.hostelease.entity.Complaint;
import com.hostelease.hostelease.service.ComplaintService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/complaints")
// @CrossOrigin(origins = "http://127.0.0.1:5500")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    // Student: Submit own complaint
    @PostMapping("/my")
    public StudentComplaintResponse addMyComplaint(
            Authentication authentication,
            @Valid @RequestBody ComplaintRequest request) {

        return complaintService.addMyComplaint(
                authentication.getName(), request);
    }

    // Student: View own complaints
    @GetMapping("/my")
    public List<StudentComplaintResponse> getMyComplaints(
            Authentication authentication) {

        return complaintService.getMyComplaints(authentication.getName());
    }

    // Admin: View all complaints
    @GetMapping
    public List<AdminComplaintResponse> getAllComplaints() {
        return complaintService.getAllComplaints();
    }

    // Admin: View complaint by ID with AI analysis
    @GetMapping("/{id}")
    public AdminComplaintResponse getComplaintById(@PathVariable Long id) {
        return complaintService.getAdminComplaintById(id);
    }

    // Admin: Update complaint details
    @PutMapping("/{id}")
    public Complaint updateComplaint(
            @PathVariable Long id,
            @Valid @RequestBody ComplaintRequest request) {

        return complaintService.updateComplaint(id, request);
    }

    // Admin: Update complaint status
    @PatchMapping("/{id}/status")
    public Complaint updateComplaintStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return complaintService.updateComplaintStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteComplaint(@PathVariable Long id) {

        complaintService.deleteComplaint(id);

        return ResponseEntity.noContent().build();
    }
}
