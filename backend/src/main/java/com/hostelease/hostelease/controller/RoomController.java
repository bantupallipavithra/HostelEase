
package com.hostelease.hostelease.controller;

import com.hostelease.hostelease.dto.RoomRequest;
import com.hostelease.hostelease.entity.Room;
import com.hostelease.hostelease.service.RoomService;

import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
// @CrossOrigin(origins = "http://127.0.0.1:5500")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    // Add room
    @PostMapping
    public Room addRoom(@Valid @RequestBody RoomRequest request) {
        return roomService.addRoom(request);
    }

    // Get all rooms
    @GetMapping
    public List<Room> getAllRooms() {
        return roomService.getAllRooms();
    }

    // Get room by ID
    @GetMapping("/{id}")
    public Room getRoomById(@PathVariable Long id) {
        return roomService.getRoomById(id);
    }

    // Update room
    @PutMapping("/{id}")
    public Room updateRoom(
            @PathVariable Long id,
            @Valid @RequestBody RoomRequest request) {

        return roomService.updateRoom(id, request);
    }

    // Mark room for maintenance
    @PatchMapping("/{id}/maintenance")
    public Room markRoomForMaintenance(@PathVariable Long id) {
        return roomService.markRoomForMaintenance(id);
    }

    // Restore room after maintenance
    @PatchMapping("/{id}/restore")
    public Room restoreRoom(@PathVariable Long id) {
        return roomService.restoreRoom(id);
    }

    // Delete room
    @DeleteMapping("/{id}")
    public String deleteRoom(@PathVariable Long id) {

        roomService.deleteRoom(id);

        return "Room deleted successfully";
    }
}
