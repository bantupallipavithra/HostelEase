
package com.hostelease.hostelease.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.hostelease.hostelease.entity.RoomAllocation;
import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.service.RoomAllocationService;
import com.hostelease.hostelease.service.StudentService;

@RestController
@RequestMapping("/api/room-allocations")
// @CrossOrigin(origins = "http://127.0.0.1:5500")
public class RoomAllocationController {

    private final RoomAllocationService allocationService;
    private final StudentService studentService;

    public RoomAllocationController(
            RoomAllocationService allocationService,
            StudentService studentService) {

        this.allocationService = allocationService;
        this.studentService = studentService;
    }

    // Admin: Allocate room to student
    @PostMapping("/student/{studentId}/room/{roomId}")
    public RoomAllocation allocateRoom(
            @PathVariable Long studentId,
            @PathVariable Long roomId) {

        return allocationService.allocateRoom(studentId, roomId);
    }

    // Admin: Vacate room
    @PatchMapping("/{allocationId}/vacate")
    public RoomAllocation vacateRoom(
            @PathVariable Long allocationId) {

        return allocationService.vacateRoom(allocationId);
    }

    // Admin: Get student's allocation history
    @GetMapping("/student/{studentId}")
    public List<RoomAllocation> getStudentAllocationHistory(
            @PathVariable Long studentId) {

        return allocationService.getStudentAllocationHistory(studentId);
    }

    // Admin: Get active allocations of a room
    @GetMapping("/room/{roomId}")
    public List<RoomAllocation> getRoomAllocations(
            @PathVariable Long roomId) {

        return allocationService.getRoomAllocations(roomId);
    }

    // Admin: Get current allocation of a student
    @GetMapping("/student/{studentId}/current")
    public RoomAllocation getCurrentAllocation(
            @PathVariable Long studentId) {

        return allocationService.getCurrentAllocation(studentId);
    }

    // Student: Get own allocation history
    @GetMapping("/my")
    public List<RoomAllocation> getMyAllocationHistory(
            Authentication authentication) {

        Student student = studentService.getMyProfile(
                authentication.getName());

        return allocationService.getStudentAllocationHistory(
                student.getId());
    }

    // Student: Get own current allocation
    @GetMapping("/my/current")
    public RoomAllocation getMyCurrentAllocation(
            Authentication authentication) {

        Student student = studentService.getMyProfile(
                authentication.getName());

        return allocationService.getCurrentAllocation(
                student.getId());
    }
}
