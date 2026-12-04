
package com.hostelease.hostelease.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hostelease.hostelease.entity.Room;
import com.hostelease.hostelease.entity.RoomAllocation;
import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.exception.InvalidRoomDataException;
import com.hostelease.hostelease.exception.ResourceNotFoundException;
import com.hostelease.hostelease.repository.RoomAllocationRepository;
import com.hostelease.hostelease.repository.RoomRepository;
import com.hostelease.hostelease.repository.StudentRepository;

@Service
public class RoomAllocationService {

    private final RoomAllocationRepository allocationRepository;
    private final StudentRepository studentRepository;
    private final RoomRepository roomRepository;

    public RoomAllocationService(
            RoomAllocationRepository allocationRepository,
            StudentRepository studentRepository,
            RoomRepository roomRepository) {

        this.allocationRepository = allocationRepository;
        this.studentRepository = studentRepository;
        this.roomRepository = roomRepository;
    }

    // Allocate room to student

    @Transactional
    public RoomAllocation allocateRoom(Long studentId, Long roomId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + studentId));

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Room not found with id: " + roomId));

        if (student.getUser() == null || !student.getUser().isActive()) {
            throw new InvalidRoomDataException(
                    "Inactive or unlinked student cannot be allocated a room");
        }

        if (allocationRepository
                .findByStudent_IdAndActiveTrue(studentId).isPresent()) {

            throw new InvalidRoomDataException(
                    "Student already has an active room allocation");
        }

        // Prevent allocation to maintenance rooms
        if ("MAINTENANCE".equals(room.getStatus())) {
            throw new InvalidRoomDataException(
                    "Cannot allocate a room that is under maintenance");
        }

        if (room.getOccupiedBeds() >= room.getCapacity()) {
            throw new InvalidRoomDataException(
                    "Room has no available beds");
        }

        RoomAllocation allocation = new RoomAllocation();
        allocation.setStudent(student);
        allocation.setRoom(room);
        allocation.setActive(true);

        room.setOccupiedBeds(room.getOccupiedBeds() + 1);
        updateRoomStatus(room);

        roomRepository.save(room);

        return allocationRepository.save(allocation);
    }

    // Vacate room
    @Transactional
    public RoomAllocation vacateRoom(Long allocationId) {

        RoomAllocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Allocation not found with id: " + allocationId));

        if (!allocation.isActive()) {
            throw new InvalidRoomDataException(
                    "This allocation is already inactive");
        }

        Room room = allocation.getRoom();

        allocation.setActive(false);
        allocation.setVacatedAt(LocalDateTime.now());

        room.setOccupiedBeds(room.getOccupiedBeds() - 1);
        updateRoomStatus(room);

        roomRepository.save(room);

        return allocationRepository.save(allocation);
    }

    // Get allocation history of student
    public List<RoomAllocation> getStudentAllocationHistory(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException(
                    "Student not found with id: " + studentId);
        }

        return allocationRepository.findByStudent_Id(studentId);
    }

    // Get active allocations of room
    public List<RoomAllocation> getRoomAllocations(Long roomId) {

        if (!roomRepository.existsById(roomId)) {
            throw new ResourceNotFoundException(
                    "Room not found with id: " + roomId);
        }

        return allocationRepository.findByRoom_IdAndActiveTrue(roomId);
    }

    // Get current allocation of student
    public RoomAllocation getCurrentAllocation(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException(
                    "Student not found with id: " + studentId);
        }

        return allocationRepository
                .findByStudent_IdAndActiveTrue(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No active room allocation found for student: "
                                + studentId));
    }

    // Update room status
    private void updateRoomStatus(Room room) {

        if ("MAINTENANCE".equals(room.getStatus())) {
            return;
        }

        if (room.getOccupiedBeds() >= room.getCapacity()) {
            room.setStatus("FULL");
        } else {
            room.setStatus("AVAILABLE");
        }
    }
}
