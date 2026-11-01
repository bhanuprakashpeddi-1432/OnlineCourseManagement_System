package com.coursemanagement.controller;

import com.coursemanagement.dto.UserResponse;
import com.coursemanagement.dto.InstructorAssignmentRequest;
import com.coursemanagement.dto.UserRoleRequest;
import com.coursemanagement.dto.CourseResponse;
import com.coursemanagement.entity.Course;
import com.coursemanagement.entity.User;
import com.coursemanagement.service.CourseService;
import com.coursemanagement.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;
    private final CourseService courseService;

    public AdminController(UserService userService, CourseService courseService) {
        this.userService = userService;
        this.courseService = courseService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers().stream()
                .map(UserResponse::new)
                .collect(Collectors.toList()));
    }

    @GetMapping("/users/role/{role}")
    public ResponseEntity<List<UserResponse>> getUsersByRole(@PathVariable String role) {
        User.Role userRole = User.Role.valueOf(role.toUpperCase());
        return ResponseEntity.ok(userService.getUsersByRole(userRole).stream()
                .map(UserResponse::new)
                .collect(Collectors.toList()));
    }

    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<UserResponse> toggleUserStatus(@PathVariable Long id) {
        User updated = userService.toggleUserStatus(id);
        return ResponseEntity.ok(new UserResponse(updated));
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<UserResponse> assignUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UserRoleRequest request) {
        final User.Role role;
        try {
            role = User.Role.valueOf(request.getRole().trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Role must be STUDENT or INSTRUCTOR");
        }
        if (role == User.Role.ADMIN) {
            throw new IllegalArgumentException("Role must be STUDENT or INSTRUCTOR");
        }
        return ResponseEntity.ok(new UserResponse(userService.assignRole(id, role)));
    }

    @PutMapping("/courses/{courseId}/instructor")
    @Transactional
    public ResponseEntity<CourseResponse> assignInstructor(
            @PathVariable Long courseId,
            @Valid @RequestBody InstructorAssignmentRequest request) {
        Course course = courseService.getCourseByIdOrThrow(courseId);
        User instructor = userService.getUserById(request.getInstructorId());
        if (instructor.getRole() != User.Role.INSTRUCTOR || !instructor.isEnabled()) {
            throw new IllegalArgumentException("Only active users with the INSTRUCTOR role can be assigned to courses");
        }
        return ResponseEntity.ok(new CourseResponse(courseService.assignInstructor(course, instructor)));
    }
}
