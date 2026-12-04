
package com.hostelease.hostelease.repository;

import com.hostelease.hostelease.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    // Find student using associated User ID
    Optional<Student> findByUser_Id(Long userId);

    // Check duplicate email
    boolean existsByEmail(String email);

    // Check duplicate phone
    boolean existsByPhone(String phone);

    Optional<Student> findByUser_Username(String username);
}
