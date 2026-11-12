package com.hostelease.hostelease.service;

import com.hostelease.hostelease.entity.Student;
import com.hostelease.hostelease.repository.RoomRepository;
import com.hostelease.hostelease.repository.StudentRepository;
import org.springframework.stereotype.Service;
import com.hostelease.hostelease.exception.ResourceNotFoundException;
import com.hostelease.hostelease.exception.RoomAllocationException;
import com.hostelease.hostelease.entity.Room;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final RoomRepository roomRepository;

    public StudentService(StudentRepository studentRepository, RoomRepository roomRepository) {
        this.studentRepository = studentRepository;
        this.roomRepository = roomRepository;
    }

    public Student addStudent(Student student) {
        return studentRepository.save(student);
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + id));
    }

    public Student updateStudent(Long id, Student updatedStudent) {
        Student existingStudent = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));

        existingStudent.setName(updatedStudent.getName());
        existingStudent.setEmail(updatedStudent.getEmail());
        existingStudent.setPhone(updatedStudent.getPhone());
        existingStudent.setCourse(updatedStudent.getCourse());
        existingStudent.setCollege(updatedStudent.getCollege());
        return studentRepository.save(existingStudent);
    }

    @Transactional
    public String allocateRoom(Long studentId, Long roomId) {

        // 1. Find student
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + studentId));

        // 2. Find room
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Room not found with id: " + roomId));

        // 3. Check whether student is already assigned
        if (student.getRoom() != null) {
            throw new RoomAllocationException(
                    "Student is already assigned to a room");
        }

        // 4. Check room capacity
        if (room.getOccupiedBeds() >= room.getCapacity()) {
            throw new RoomAllocationException(
                    "Room is already full");
        }

        // 5. Assign room to student
        student.setRoom(room);

        // 6. Increase occupied beds
        room.setOccupiedBeds(room.getOccupiedBeds() + 1);

        // 7. Update room status
        if (room.getOccupiedBeds() == room.getCapacity()) {
            room.setStatus("FULL");
        } else {
            room.setStatus("AVAILABLE");
        }

        // 8. Save both records
        studentRepository.save(student);
        roomRepository.save(room);

        return "Room allocated successfully to student: " + student.getName();
    }

    public void deleteStudent(Long id) {
        if (!studentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Student not found with id: " + id);
        }
        studentRepository.deleteById(id);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // Get students who are not allocated to any room
    public List<Student> getUnallocatedStudents() {
        return studentRepository.findByRoomIsNull();
    }

}