package com.hostelease.hostelease.repository;

import com.hostelease.hostelease.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomRepository extends JpaRepository<Room, Long> {

}