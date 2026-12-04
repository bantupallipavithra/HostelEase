
package com.hostelease.hostelease.service;

import java.util.List;
import java.util.Objects;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hostelease.hostelease.dto.RegisterRequest;
import com.hostelease.hostelease.entity.Role;
import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.entity.User;
import com.hostelease.hostelease.exception.ResourceNotFoundException;
import com.hostelease.hostelease.repository.StudentRepository;
import com.hostelease.hostelease.repository.UserRepository;
import com.hostelease.hostelease.repository.RoomAllocationRepository;
import com.hostelease.hostelease.repository.ComplaintRepository;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final RoomAllocationRepository allocationRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            RoomAllocationRepository allocationRepository,
            ComplaintRepository complaintRepository) {

        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.allocationRepository = allocationRepository;
        this.complaintRepository = complaintRepository;
    }

    // Register student and create User account
    @Transactional
    public Student addStudent(RegisterRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalStateException("Username already exists");
        }

        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new IllegalStateException("Email already exists");
        }

        if (studentRepository.existsByPhone(request.getPhone())) {
            throw new IllegalStateException("Phone number already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.STUDENT);
        user.setActive(true);

        User savedUser = userRepository.save(user);

        Student student = new Student();
        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setPhone(request.getPhone());
        student.setCourse(request.getCourse());
        student.setCollege(request.getCollege());
        student.setUser(savedUser);

        return studentRepository.save(student);
    }

    // Get student by ID
    public Student getStudentById(Long id) {

        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + id));
    }

    // Get all students
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // Update student details
    public Student updateStudent(Long id, Student updatedStudent) {

        Student existingStudent = getStudentById(id);

        if (!Objects.equals(existingStudent.getEmail(),
                updatedStudent.getEmail())
                && studentRepository.existsByEmail(updatedStudent.getEmail())) {

            throw new IllegalStateException("Email already exists");
        }

        if (!Objects.equals(existingStudent.getPhone(),
                updatedStudent.getPhone())
                && studentRepository.existsByPhone(updatedStudent.getPhone())) {

            throw new IllegalStateException("Phone number already exists");
        }

        existingStudent.setName(updatedStudent.getName());
        existingStudent.setEmail(updatedStudent.getEmail());
        existingStudent.setPhone(updatedStudent.getPhone());
        existingStudent.setCourse(updatedStudent.getCourse());
        existingStudent.setCollege(updatedStudent.getCollege());

        return studentRepository.save(existingStudent);
    }

    // Permanently delete student and linked user
    @Transactional
    public String deleteStudent(Long id) {

        Student student = getStudentById(id);

        // Check complaint history
        if (complaintRepository.existsByStudent_Id(id)) {
            throw new IllegalStateException(
                    "Cannot delete student because complaint history exists");
        }

        // Check room allocation history
        if (allocationRepository.existsByStudent_Id(id)) {
            throw new IllegalStateException(
                    "Cannot delete student because room allocation history exists");
        }

        User user = student.getUser();

        // Delete Student first because it references User
        studentRepository.delete(student);

        // Delete linked User account
        if (user != null) {
            userRepository.delete(user);
        }

        return "Student deleted successfully";
    }

    // Get logged-in student's profile
    public Student getMyProfile(String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found"));

        return studentRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student profile not found"));
    }

    public Student getStudentByUsername(String username) {

        return studentRepository.findByUser_Username(username)
                .orElseThrow(() -> new RuntimeException("Student not found"));
    }
}
