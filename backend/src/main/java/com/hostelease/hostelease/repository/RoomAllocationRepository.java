
package com.hostelease.hostelease.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hostelease.hostelease.entity.RoomAllocation;

public interface RoomAllocationRepository
        extends JpaRepository<RoomAllocation, Long> {

    // Find all allocations of a student
    List<RoomAllocation> findByStudent_Id(Long studentId);

    // Find the active allocation of a student
    Optional<RoomAllocation> findByStudent_IdAndActiveTrue(Long studentId);

    // Find all active allocations of a room
    List<RoomAllocation> findByRoom_IdAndActiveTrue(Long roomId);

    // Check whether a room has active allocations
    boolean existsByRoom_IdAndActiveTrue(Long roomId);

    boolean existsByRoom_Id(Long roomId);

    boolean existsByStudent_Id(Long studentId);
}
