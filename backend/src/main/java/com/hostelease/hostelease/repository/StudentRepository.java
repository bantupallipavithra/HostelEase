
package com.hostelease.hostelease.repository;

import com.hostelease.hostelease.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    List<Student> findByRoomIsNull();

    Optional<Student> findByUserId(Long userId);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);
}
