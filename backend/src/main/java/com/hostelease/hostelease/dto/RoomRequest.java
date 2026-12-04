
package com.hostelease.hostelease.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class RoomRequest {

    @NotBlank(message = "Room number cannot be blank")
    private String roomNumber;

    @Min(value = 0, message = "Floor cannot be negative")
    private int floor;

    @Min(value = 1, message = "Capacity must be at least 1")
    private int capacity;

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public int getFloor() {
        return floor;
    }

    public void setFloor(int floor) {
        this.floor = floor;
    }

    public int getCapacity() {
        return capacity;
    }

    public void setCapacity(int capacity) {
        this.capacity = capacity;
    }
}
