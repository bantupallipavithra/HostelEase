package com.hostelease.hostelease.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.hostelease.hostelease.entity.Complaint;
import java.util.List;

public interface ComplaintRepository
        extends JpaRepository<Complaint, Long> {

    List<Complaint> findByStudentId(Long studentId);
}