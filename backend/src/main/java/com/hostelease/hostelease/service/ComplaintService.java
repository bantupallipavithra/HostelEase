
package com.hostelease.hostelease.service;

import java.util.List;
import com.hostelease.hostelease.dto.AdminComplaintResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.hostelease.hostelease.dto.StudentComplaintResponse;
import com.hostelease.hostelease.dto.AiComplaintAnalysis;
import com.hostelease.hostelease.dto.ComplaintRequest;
import com.hostelease.hostelease.entity.Complaint;
import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.exception.InvalidComplaintStatusException;
import com.hostelease.hostelease.exception.ResourceNotFoundException;
import com.hostelease.hostelease.repository.ComplaintRepository;
import com.hostelease.hostelease.repository.StudentRepository;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private static final Logger logger = LoggerFactory.getLogger(ComplaintService.class);
    private final OpenAIService openAIService;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            StudentRepository studentRepository,
            StudentService studentService,
            OpenAIService openAIService) {

        this.complaintRepository = complaintRepository;
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.openAIService = openAIService;
    }

    // Student: Submit own complaint
    public StudentComplaintResponse addMyComplaint(
            String username,
            ComplaintRequest request) {

        Student student = studentService.getMyProfile(username);

        if (student.getUser() == null || !student.getUser().isActive()) {
            throw new IllegalStateException(
                    "Inactive or unlinked student cannot submit complaints");
        }

        Complaint complaint = new Complaint();

        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());
        complaint.setStatus("PENDING");
        complaint.setStudent(student);

        // Step 1: Save complaint first
        Complaint savedComplaint = complaintRepository.save(complaint);

        // Step 2: Analyse complaint using AI
        try {
            AiComplaintAnalysis analysis = openAIService.analyzeComplaint(
                    savedComplaint.getTitle(),
                    savedComplaint.getDescription(),
                    savedComplaint.getCategory());

            // Step 3: Store AI suggestions
            savedComplaint.setAiSuggestedCategory(
                    analysis.getSuggestedCategory());

            savedComplaint.setPriority(analysis.getPriority());
            savedComplaint.setSentiment(analysis.getSentiment());
            savedComplaint.setAiSummary(analysis.getSummary());
            savedComplaint.setSuggestedAction(analysis.getSuggestedAction());

            savedComplaint = complaintRepository.save(savedComplaint);

        } catch (Exception e) {
            logger.warn(
                    "AI analysis failed for complaint ID {}",
                    savedComplaint.getId(), e);
        }

        return toStudentResponse(savedComplaint);
    }

    // Student: View own complaints
    @Transactional(readOnly = true)
    public List<StudentComplaintResponse> getMyComplaints(String username) {

        Student student = studentService.getMyProfile(username);

        return complaintRepository.findByStudent_Id(student.getId())
                .stream()
                .map(this::toStudentResponse)
                .toList();
    }

    // Admin: View all complaints
    @Transactional(readOnly = true)
    public List<AdminComplaintResponse> getAllComplaints() {

        return complaintRepository.findAll()
                .stream()
                .map(this::toAdminResponse)
                .toList();
    }

    // Admin: View complaint by ID with AI analysis
    @Transactional(readOnly = true)
    public AdminComplaintResponse getAdminComplaintById(Long id) {

        Complaint complaint = getComplaintById(id);

        return toAdminResponse(complaint);
    }

    // Admin: View complaints by student ID
    public List<Complaint> getComplaintsByStudent(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException(
                    "Student not found with id: " + studentId);
        }

        return complaintRepository.findByStudent_Id(studentId);
    }

    // Admin: View complaint by ID
    public Complaint getComplaintById(Long id) {

        return complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Complaint not found with id: " + id));
    }

    // Admin: Update complaint details
    public Complaint updateComplaint(
            Long id,
            ComplaintRequest request) {

        Complaint complaint = getComplaintById(id);

        if (!"PENDING".equals(complaint.getStatus())) {
            throw new IllegalStateException(
                    "Only pending complaints can be updated");
        }

        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setCategory(request.getCategory());

        return complaintRepository.save(complaint);
    }

    // Admin: Update complaint status
    public Complaint updateComplaintStatus(Long id, String status) {

        Complaint complaint = getComplaintById(id);

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException(
                    "Complaint status cannot be empty");
        }

        String newStatus = status.trim().toUpperCase();

        List<String> validStatuses = List.of(
                "PENDING",
                "IN_PROGRESS",
                "RESOLVED",
                "REJECTED");

        if (!validStatuses.contains(newStatus)) {
            throw new InvalidComplaintStatusException(
                    "Invalid complaint status: " + status);
        }

        complaint.setStatus(newStatus);

        return complaintRepository.save(complaint);
    }

    private StudentComplaintResponse toStudentResponse(Complaint complaint) {

        return new StudentComplaintResponse(
                complaint.getId(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getStatus(),
                complaint.getCreatedAt());
    }

    private AdminComplaintResponse toAdminResponse(Complaint complaint) {

        Student student = complaint.getStudent();

        return new AdminComplaintResponse(
                complaint.getId(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getStatus(),
                complaint.getCreatedAt(),
                student.getName(),
                student.getEmail(),
                complaint.getAiSuggestedCategory(),
                complaint.getPriority(),
                complaint.getSentiment(),
                complaint.getAiSummary(),
                complaint.getSuggestedAction());
    }

    public void deleteComplaint(Long id) {

    Complaint complaint = getComplaintById(id);

    complaintRepository.delete(complaint);
}
}
