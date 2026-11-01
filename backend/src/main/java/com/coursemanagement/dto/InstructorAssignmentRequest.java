package com.coursemanagement.dto;

import jakarta.validation.constraints.NotNull;

public class InstructorAssignmentRequest {
    @NotNull
    private Long instructorId;

    public Long getInstructorId() {
        return instructorId;
    }

    public void setInstructorId(Long instructorId) {
        this.instructorId = instructorId;
    }
}
