package com.coursemanagement.repository;

import com.coursemanagement.entity.Lesson;
import com.coursemanagement.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LessonRepository extends JpaRepository<Lesson, Long> {
    @Query("SELECT l FROM Lesson l JOIN FETCH l.course c JOIN FETCH c.instructor " +
           "WHERE c = :course ORDER BY l.order ASC")
    List<Lesson> findByCourseOrderByOrderAsc(@Param("course") Course course);

    @Query("SELECT l FROM Lesson l JOIN FETCH l.course c JOIN FETCH c.instructor " +
           "WHERE c.id = :courseId ORDER BY l.order ASC")
    List<Lesson> findByCourseId(@Param("courseId") Long courseId);

    @Query("SELECT l FROM Lesson l JOIN FETCH l.course c JOIN FETCH c.instructor WHERE l.id = :id")
    Optional<Lesson> findByIdWithCourse(@Param("id") Long id);
}
