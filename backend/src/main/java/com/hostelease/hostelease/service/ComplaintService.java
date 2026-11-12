
package com.hostelease.hostelease.service;

import java.util.List;

import org.springframework.stereotype.Service;
import com.hostelease.hostelease.entity.User;
import com.hostelease.hostelease.repository.UserRepository;
import com.hostelease.hostelease.entity.Complaint;
import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.repository.ComplaintRepository;
import com.hostelease.hostelease.repository.StudentRepository;
import com.hostelease.hostelease.exception.InvalidComplaintStatusException;
import com.hostelease.hostelease.exception.ResourceNotFoundException;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            StudentRepository studentRepository,
            UserRepository userRepository) {

        this.complaintRepository = complaintRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    // Add Complaint
    public Complaint addComplaint(Long studentId, Complaint complaint) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + studentId));

        complaint.setStudent(student);

        return complaintRepository.save(complaint);
    }

    // Get All Complaints
    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    // Get complaints of the logged-in student
    public List<Complaint> getMyComplaints(String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found: " + username));

        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student profile not linked to this account"));

        return complaintRepository.findByStudentId(student.getId());
    }

    // Get Complaint By ID
    public Complaint getComplaintById(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Complaint not found with id: " + id));
    }

    // Update Complaint
    public Complaint updateComplaint(Long id, Complaint updatedComplaint) {

        Complaint existingComplaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Complaint not found with id: " + id));

        existingComplaint.setTitle(updatedComplaint.getTitle());
        existingComplaint.setDescription(updatedComplaint.getDescription());
        existingComplaint.setCategory(updatedComplaint.getCategory());

        return complaintRepository.save(existingComplaint);
    }

    // Update Complaint Status
    public Complaint updateComplaintStatus(Long id, String status) {

        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Complaint not found with id: " + id));

        // Normalize status
        status = status.trim().toUpperCase();

        // Validate status
        if (!status.equals("PENDING")
                && !status.equals("IN_PROGRESS")
                && !status.equals("RESOLVED")) {

            throw new InvalidComplaintStatusException(
                    "Invalid complaint status. Allowed statuses: PENDING, IN_PROGRESS, RESOLVED");
        }

        complaint.setStatus(status);

        return complaintRepository.save(complaint);
    }

    // Delete Complaint
    public void deleteComplaint(Long id) {

        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Complaint not found with id: " + id));

        complaintRepository.delete(complaint);
    }

    public Complaint addMyComplaint(String username, Complaint complaint) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found: " + username));

        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student profile not linked to this account"));

        complaint.setStudent(student);

        return complaintRepository.save(complaint);
    }

}
