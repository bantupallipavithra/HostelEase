
package com.hostelease.hostelease.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import com.hostelease.hostelease.entity.Complaint;
import com.hostelease.hostelease.service.ComplaintService;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    // Add Complaint
    @PostMapping("/student/{studentId}")
    public Complaint addComplaint(
            @PathVariable Long studentId,
            @Valid @RequestBody Complaint complaint) {

        return complaintService.addComplaint(studentId, complaint);
    }

    // Get All Complaints
    @GetMapping
    public List<Complaint> getAllComplaints() {
        return complaintService.getAllComplaints();
    }

    // Get complaints of the logged-in student
    @GetMapping("/my")
    public List<Complaint> getMyComplaints(Authentication authentication) {

        String username = authentication.getName();

        return complaintService.getMyComplaints(username);
    }

    // Get Complaint By ID
    @GetMapping("/{id:\\d+}")
    public Complaint getComplaintById(@PathVariable Long id) {
        return complaintService.getComplaintById(id);
    }

    // Update Complaint
    @PutMapping("/{id}")
    public Complaint updateComplaint(
            @PathVariable Long id,
            @Valid @RequestBody Complaint complaint) {

        return complaintService.updateComplaint(id, complaint);
    }

    // Update Complaint Status
    @PatchMapping("/{id}/status")
    public Complaint updateComplaintStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return complaintService.updateComplaintStatus(id, status);
    }

    // Delete Complaint
    @DeleteMapping("/{id}")
    public String deleteComplaint(@PathVariable Long id) {

        complaintService.deleteComplaint(id);

        return "Complaint deleted successfully";
    }

    @PostMapping("/my")
    public Complaint addMyComplaint(
            Authentication authentication,
            @Valid @RequestBody Complaint complaint) {

        return complaintService.addMyComplaint(
                authentication.getName(), complaint);
    }

}
