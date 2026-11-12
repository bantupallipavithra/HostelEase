package com.hostelease.hostelease.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hostelease.hostelease.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

}
