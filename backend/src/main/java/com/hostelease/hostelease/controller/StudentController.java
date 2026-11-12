package com.hostelease.hostelease.controller;

import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.service.StudentService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @PostMapping
    public Student addStudent(@Valid @RequestBody Student student) {
        return studentService.addStudent(student);
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    // Get students who are not allocated to any room
    @GetMapping("/unallocated")
    public List<Student> getUnallocatedStudents() {
        return studentService.getUnallocatedStudents();
    }

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return studentService.getStudentById(id);
    }

    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @RequestBody Student student) {

        return studentService.updateStudent(id, student);
    }

    @PutMapping("/{studentId}/allocate-room/{roomId}")
    public String allocateRoom(
            @PathVariable Long studentId,
            @PathVariable Long roomId) {

        return studentService.allocateRoom(studentId, roomId);
    }

    @DeleteMapping("/{id}")
    public String deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return "Student deleted successfully";
    }

}