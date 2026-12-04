
package com.hostelease.hostelease.service;

import com.hostelease.hostelease.dto.RoomRequest;
import com.hostelease.hostelease.entity.Room;
import com.hostelease.hostelease.exception.ResourceNotFoundException;
import com.hostelease.hostelease.exception.InvalidRoomDataException;
import com.hostelease.hostelease.repository.RoomAllocationRepository;
import com.hostelease.hostelease.repository.RoomRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomAllocationRepository allocationRepository;

    public RoomService(
            RoomRepository roomRepository,
            RoomAllocationRepository allocationRepository) {

        this.roomRepository = roomRepository;
        this.allocationRepository = allocationRepository;
    }

    // Add room
    public Room addRoom(RoomRequest request) {

        if (roomRepository.existsByRoomNumber(request.getRoomNumber())) {
            throw new InvalidRoomDataException(
                    "Room number already exists");
        }

        Room room = new Room();
        room.setRoomNumber(request.getRoomNumber());
        room.setFloor(request.getFloor());
        room.setCapacity(request.getCapacity());
        room.setOccupiedBeds(0);
        room.setStatus("AVAILABLE");

        return roomRepository.save(room);
    }

    // Get all rooms
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    // Get room by ID
    public Room getRoomById(Long id) {

        return roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Room not found with id: " + id));
    }

    // Update room
    public Room updateRoom(Long id, RoomRequest request) {

        Room existingRoom = getRoomById(id);

        if (roomRepository.existsByRoomNumberAndIdNot(
                request.getRoomNumber(), id)) {

            throw new InvalidRoomDataException(
                    "Room number already exists");
        }

        if (request.getCapacity() < existingRoom.getOccupiedBeds()) {
            throw new InvalidRoomDataException(
                    "Capacity cannot be less than occupied beds");
        }

        existingRoom.setRoomNumber(request.getRoomNumber());
        existingRoom.setFloor(request.getFloor());
        existingRoom.setCapacity(request.getCapacity());

        updateRoomStatus(existingRoom);

        return roomRepository.save(existingRoom);
    }

    // Mark room as maintenance
    @Transactional
    public Room markRoomForMaintenance(Long id) {

        Room room = getRoomById(id);

        if (room.getOccupiedBeds() > 0) {
            throw new InvalidRoomDataException(
                    "Cannot mark a room for maintenance while students are allocated");
        }

        if ("MAINTENANCE".equals(room.getStatus())) {
            throw new InvalidRoomDataException(
                    "Room is already under maintenance");
        }

        room.setStatus("MAINTENANCE");

        return roomRepository.save(room);
    }

    // Restore room after maintenance
    @Transactional
    public Room restoreRoom(Long id) {

        Room room = getRoomById(id);

        if (!"MAINTENANCE".equals(room.getStatus())) {
            throw new InvalidRoomDataException(
                    "Room is not under maintenance");
        }

        if (room.getOccupiedBeds() > 0) {
            throw new InvalidRoomDataException(
                    "Cannot restore a room with occupied beds");
        }

        room.setStatus("AVAILABLE");

        return roomRepository.save(room);
    }

    // Delete room only when it has no allocation history
    @Transactional
    public void deleteRoom(Long id) {

        Room existingRoom = getRoomById(id);

        if (allocationRepository.existsByRoom_IdAndActiveTrue(id)) {
            throw new InvalidRoomDataException(
                    "Cannot delete a room with active allocations");
        }

        if (allocationRepositoryHasHistory(id)) {
            throw new InvalidRoomDataException(
                    "Cannot delete a room with allocation history");
        }

        if (existingRoom.getOccupiedBeds() > 0) {
            throw new InvalidRoomDataException(
                    "Cannot delete a room with occupied beds");
        }

        roomRepository.delete(existingRoom);
    }

    private boolean allocationRepositoryHasHistory(Long roomId) {
        return allocationRepository.existsByRoom_Id(roomId);
    }

    // Update room status without overwriting MAINTENANCE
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
