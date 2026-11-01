package com.coursemanagement.controller;

import com.coursemanagement.dto.CourseRequest;
import com.coursemanagement.dto.CourseResponse;
import com.coursemanagement.dto.UserResponse;
import com.coursemanagement.entity.Course;
import com.coursemanagement.entity.Enrollment;
import com.coursemanagement.entity.User;
import com.coursemanagement.service.CourseService;
import com.coursemanagement.service.EnrollmentService;
import com.coursemanagement.service.ProgressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;
    private final EnrollmentService enrollmentService;
    private final ProgressService progressService;

    public CourseController(CourseService courseService, EnrollmentService enrollmentService,
                            ProgressService progressService) {
        this.courseService = courseService;
        this.enrollmentService = enrollmentService;
        this.progressService = progressService;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<CourseResponse>> getAllCourses(Authentication authentication) {
        User student = getStudent(authentication);
        List<CourseResponse> courseResponses = courseService.getAllCourses().stream()
                .map(course -> toCourseResponse(course, student))
                .collect(Collectors.toList());
        return ResponseEntity.ok(courseResponses);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<CourseResponse> getCourseById(@PathVariable Long id, Authentication authentication) {
        Course course = courseService.getCourseByIdOrThrow(id);
        return ResponseEntity.ok(toCourseResponse(course, getStudent(authentication)));
    }

    @GetMapping("/{id}/students")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    @Transactional(readOnly = true)
    public ResponseEntity<List<UserResponse>> getCourseStudents(
            @PathVariable Long id, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        Course course = courseService.getCourseByIdOrThrow(id);
        if (user.getRole() != User.Role.ADMIN
                && !course.getInstructor().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<UserResponse> students = enrollmentService.getEnrollmentsByCourse(course).stream()
                .map(Enrollment::getStudent)
                .map(UserResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(students);
    }

    @GetMapping("/my-courses")
    @Transactional(readOnly = true)
    public ResponseEntity<List<CourseResponse>> getMyCourses(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<Course> courses;

        if (user.getRole() == User.Role.ADMIN) {
            courses = courseService.getAllCourses();
        } else if (user.getRole() == User.Role.INSTRUCTOR) {
            courses = courseService.getCoursesByInstructor(user);
        } else {
            courses = courseService.getEnrolledCourses(user.getId());
        }

        List<CourseResponse> courseResponses = courses.stream()
                .map(course -> toCourseResponse(course, user.getRole() == User.Role.STUDENT ? user : null))
                .collect(Collectors.toList());
        return ResponseEntity.ok(courseResponses);
    }

    @GetMapping("/available")
    @PreAuthorize("hasRole('STUDENT')")
    @Transactional(readOnly = true)
    public ResponseEntity<List<CourseResponse>> getAvailableCourses(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<CourseResponse> courseResponses = courseService.getAvailableCoursesForStudent(user.getId()).stream()
                .map(CourseResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(courseResponses);
    }

    private User getStudent(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)
                || user.getRole() != User.Role.STUDENT) {
            return null;
        }
        return user;
    }

    private CourseResponse toCourseResponse(Course course, User student) {
        if (student == null) {
            return new CourseResponse(course);
        }
        boolean enrolled = enrollmentService.isStudentEnrolled(student, course);
        int totalLessons = course.getLessons().size();
        int completedLessons = progressService.getCompletedLessonsCount(student.getId(), course.getId()).intValue();
        int completion = totalLessons == 0 ? 0 : (completedLessons * 100) / totalLessons;
        return new CourseResponse(course, enrolled, completion);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    @Transactional
    public ResponseEntity<CourseResponse> createCourse(@Valid @RequestBody CourseRequest courseRequest,
                                                       Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        Course course = new Course(courseRequest.getTitle(), courseRequest.getDescription(), user);
        Course savedCourse = courseService.createCourse(course);
        return ResponseEntity.status(HttpStatus.CREATED).body(new CourseResponse(savedCourse));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    @Transactional
    public ResponseEntity<CourseResponse> updateCourse(@PathVariable Long id,
                                                       @Valid @RequestBody CourseRequest courseRequest,
                                                       Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        Course course = courseService.getCourseByIdOrThrow(id);

        if (!course.getInstructor().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        course.setTitle(courseRequest.getTitle());
        course.setDescription(courseRequest.getDescription());

        Course updatedCourse = courseService.updateCourse(course);
        return ResponseEntity.ok(new CourseResponse(updatedCourse));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        Course course = courseService.getCourseByIdOrThrow(id);

        if (!course.getInstructor().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{courseId}/enroll")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> enrollInCourse(@PathVariable Long courseId, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        Course course = courseService.getCourseByIdOrThrow(courseId);

        try {
            enrollmentService.enrollStudent(user, course);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{courseId}/unenroll")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> unenrollFromCourse(@PathVariable Long courseId, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        Course course = courseService.getCourseByIdOrThrow(courseId);
        enrollmentService.unenrollStudent(user, course);
        return ResponseEntity.ok().build();
    }
}