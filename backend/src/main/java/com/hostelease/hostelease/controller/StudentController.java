
package com.hostelease.hostelease.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.hostelease.hostelease.dto.RegisterRequest;
import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.service.StudentService;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/students")
// @CrossOrigin(origins = "http://127.0.0.1:5500")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    // Register student
    @PostMapping
    public Student addStudent(
            @Valid @RequestBody RegisterRequest request) {

        return studentService.addStudent(request);
    }

    // Get all students
    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    // Get student by ID
    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return studentService.getStudentById(id);
    }

    // Update student details
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody Student student) {

        return studentService.updateStudent(id, student);
    }

    // Deactivate student account
    @DeleteMapping("/{id}")
    public String deleteStudent(@PathVariable Long id) {
        return studentService.deleteStudent(id);
    }

    @GetMapping("/me")
    public ResponseEntity<Student> getMyProfile(Authentication authentication) {
        Student student = studentService.getStudentByUsername(authentication.getName());
        return ResponseEntity.ok(student);
    }
}
