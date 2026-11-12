package com.hostelease.hostelease.service;

import com.hostelease.hostelease.entity.Room;
import com.hostelease.hostelease.exception.ResourceNotFoundException;
import com.hostelease.hostelease.repository.RoomRepository;
import org.springframework.stereotype.Service;
import com.hostelease.hostelease.exception.InvalidRoomDataException;

import java.util.List;

@Service
public class RoomService {

        private final RoomRepository roomRepository;

        public RoomService(RoomRepository roomRepository) {
                this.roomRepository = roomRepository;
        }

        public Room addRoom(Room room) {
                if (room.getOccupiedBeds() > room.getCapacity()) {
                        throw new InvalidRoomDataException(
        "Occupied beds cannot be greater than capacity");
                }
                if (room.getOccupiedBeds() == room.getCapacity()) {
                        room.setStatus("FULL");
                } else {
                        room.setStatus("AVAILABLE");
                }
                return roomRepository.save(room);
        }

        public List<Room> getAllRooms() {
                return roomRepository.findAll();
        }

        public Room getRoomById(Long id) {
                return roomRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Room not found with id: " + id));
        }

        public Room updateRoom(Long id, Room room) {
                if (room.getOccupiedBeds() > room.getCapacity()) {
    throw new InvalidRoomDataException(
            "Occupied beds cannot be greater than capacity"
    );
}
                Room existingRoom = roomRepository.findById(id)
                         .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
                existingRoom.setRoomNumber(room.getRoomNumber());
                existingRoom.setFloor(room.getFloor());
                existingRoom.setCapacity(room.getCapacity());
                existingRoom.setOccupiedBeds(room.getOccupiedBeds());
                if (room.getOccupiedBeds() == room.getCapacity()) {
                        existingRoom.setStatus("FULL");
                } else {
                        existingRoom.setStatus("AVAILABLE");
                }
                return roomRepository.save(existingRoom);
        }

        public void deleteRoom(Long id) {
                Room existingRoom = roomRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
                roomRepository.delete(existingRoom);
        }

}