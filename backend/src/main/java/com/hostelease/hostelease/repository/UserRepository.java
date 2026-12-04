
package com.hostelease.hostelease.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hostelease.hostelease.entity.User;
import com.hostelease.hostelease.entity.Role;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByRole(Role role);
}
