package com.coursemanagement.dto;

import com.coursemanagement.entity.Lesson;

import java.time.LocalDateTime;

public class LessonResponse {
    private Long id;
    private String title;
    private String content;
    private String videoUrl;
    private Integer order;
    private Long courseId;
    private String courseTitle;
    private Long courseInstructorId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private boolean completed;

    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }

    public LessonResponse() {}

    public LessonResponse(Lesson lesson, boolean preview) {
        this(lesson);
        if (preview) {
            this.content = null;
            this.videoUrl = null;
        }
    }

    public LessonResponse(Lesson lesson) {
        this.id = lesson.getId();
        this.title = lesson.getTitle();
        this.content = lesson.getContent();
        this.videoUrl = lesson.getVideoUrl();
        this.order = lesson.getOrder();
        this.courseId = lesson.getCourse().getId();
        this.courseTitle = lesson.getCourse().getTitle();
        this.courseInstructorId = lesson.getCourse().getInstructor().getId();
        this.createdAt = lesson.getCreatedAt();
        this.updatedAt = lesson.getUpdatedAt();
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }

    public Integer getOrder() {
        return order;
    }

    public void setOrder(Integer order) {
        this.order = order;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public Long getCourseInstructorId() {
        return courseInstructorId;
    }

    public void setCourseInstructorId(Long courseInstructorId) {
        this.courseInstructorId = courseInstructorId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
