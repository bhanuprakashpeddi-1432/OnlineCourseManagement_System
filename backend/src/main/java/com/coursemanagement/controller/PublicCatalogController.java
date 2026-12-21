package com.coursemanagement.controller;

import com.coursemanagement.service.CourseService;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PublicCatalogController {
    private final CourseService courses;

    public PublicCatalogController(CourseService courses) {
        this.courses = courses;
    }

    public record Instructor(String firstName, String lastName) {}
    public record Listing(Long id, String title, String description, Instructor instructor,
                          int lessonsCount, long enrollmentsCount) {}

    @GetMapping("/api/public/courses")
    @Transactional(readOnly = true)
    public List<Listing> list() {
        return courses.getAllCourses().stream().map(course -> {
            var teacher = course.getInstructor();
            return new Listing(course.getId(), course.getTitle(), course.getDescription(),
                    new Instructor(teacher.getFirstName(), teacher.getLastName()),
                    course.getLessons().size(),
                    course.getEnrollments().stream().filter(e -> e.isActive()).count());
        }).toList();
    }
}
