
package com.hostelease.hostelease.service;

import org.springframework.stereotype.Service;

import com.hostelease.hostelease.dto.AdminDashboardResponse;
import com.hostelease.hostelease.entity.Room;
import com.hostelease.hostelease.repository.StudentRepository;
import com.hostelease.hostelease.repository.RoomRepository;
import com.hostelease.hostelease.repository.ComplaintRepository;

@Service
public class AdminDashboardService {

    private final StudentRepository studentRepository;
    private final RoomRepository roomRepository;
    private final ComplaintRepository complaintRepository;

    public AdminDashboardService(
            StudentRepository studentRepository,
            RoomRepository roomRepository,
            ComplaintRepository complaintRepository) {

        this.studentRepository = studentRepository;
        this.roomRepository = roomRepository;
        this.complaintRepository = complaintRepository;
    }

    public long getTotalStudents() {
        return studentRepository.count();
    }

    public long getTotalRooms() {
        return roomRepository.count();
    }

    public int getTotalOccupiedBeds() {
        return roomRepository.findAll()
                .stream()
                .mapToInt(Room::getOccupiedBeds)
                .sum();
    }

    public int getTotalAvailableBeds() {
        return roomRepository.findAll()
                .stream()
                .mapToInt(Room::getAvailableBeds)
                .sum();
    }

    public long getFullRooms() {
        return roomRepository.findAll()
                .stream()
                .filter(room -> room.getOccupiedBeds() == room.getCapacity())
                .count();
    }

    public long getPendingComplaints() {
        return complaintRepository.findAll()
                .stream()
                .filter(complaint -> "PENDING".equals(complaint.getStatus()))
                .count();
    }

    public long getResolvedComplaints() {
        return complaintRepository.findAll()
                .stream()
                .filter(complaint -> "RESOLVED".equals(complaint.getStatus()))
                .count();
    }

    public AdminDashboardResponse getDashboardData() {

        AdminDashboardResponse response = new AdminDashboardResponse();

        response.setTotalStudents(getTotalStudents());
        response.setTotalRooms(getTotalRooms());
        response.setTotalOccupiedBeds(getTotalOccupiedBeds());
        response.setTotalAvailableBeds(getTotalAvailableBeds());
        response.setFullRooms(getFullRooms());
        response.setPendingComplaints(getPendingComplaints());
        response.setResolvedComplaints(getResolvedComplaints());

        return response;
    }
}
