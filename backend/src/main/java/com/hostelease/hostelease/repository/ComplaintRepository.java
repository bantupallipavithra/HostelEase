
package com.hostelease.hostelease.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hostelease.hostelease.entity.Complaint;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByStudent_Id(Long studentId);

    boolean existsByStudent_Id(Long studentId);

    long countByStudent_Id(Long studentId);

    long countByStudent_IdAndStatus(Long studentId, String status);
}
