
package com.hostelease.hostelease.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hostelease.hostelease.dto.StudentDashboardResponse;
import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.entity.RoomAllocation;
import com.hostelease.hostelease.repository.ComplaintRepository;
import com.hostelease.hostelease.repository.RoomAllocationRepository;

@Service
public class StudentDashboardService {

    private final StudentService studentService;
    private final RoomAllocationRepository allocationRepository;
    private final ComplaintRepository complaintRepository;

    public StudentDashboardService(
            StudentService studentService,
            RoomAllocationRepository allocationRepository,
            ComplaintRepository complaintRepository) {

        this.studentService = studentService;
        this.allocationRepository = allocationRepository;
        this.complaintRepository = complaintRepository;
    }

    @Transactional(readOnly = true)
    public StudentDashboardResponse getDashboardData(String username) {

        // Get logged-in student's profile
        Student student = studentService.getMyProfile(username);

        Long studentId = student.getId();

        StudentDashboardResponse response =
                new StudentDashboardResponse();

        // Student details
        response.setStudentName(student.getName());
        response.setEmail(student.getEmail());
        response.setCourse(student.getCourse());

        // Current room allocation
        allocationRepository
                .findByStudent_IdAndActiveTrue(studentId)
                .ifPresent(allocation -> {

                    response.setRoomNumber(
                            allocation.getRoom().getRoomNumber());

                    response.setFloor(
                            allocation.getRoom().getFloor());
                });

        // Complaint statistics
        response.setTotalComplaints(
                complaintRepository.countByStudent_Id(studentId));

        response.setPendingComplaints(
                complaintRepository.countByStudent_IdAndStatus(
                        studentId, "PENDING"));

        response.setInProgressComplaints(
                complaintRepository.countByStudent_IdAndStatus(
                        studentId, "IN_PROGRESS"));

        response.setResolvedComplaints(
                complaintRepository.countByStudent_IdAndStatus(
                        studentId, "RESOLVED"));

        return response;
    }
}
