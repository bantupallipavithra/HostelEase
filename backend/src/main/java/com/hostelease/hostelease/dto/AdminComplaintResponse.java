
package com.hostelease.hostelease.dto;

import java.time.LocalDateTime;

public class AdminComplaintResponse {

    private Long id;
    private String title;
    private String description;
    private String category;
    private String status;
    private LocalDateTime createdAt;

    private String studentName;
    private String studentEmail;

    private String aiSuggestedCategory;
    private String priority;
    private String sentiment;
    private String aiSummary;
    private String suggestedAction;

    public AdminComplaintResponse() {
    }

    public AdminComplaintResponse(
            Long id,
            String title,
            String description,
            String category,
            String status,
            LocalDateTime createdAt,
            String studentName,
            String studentEmail,
            String aiSuggestedCategory,
            String priority,
            String sentiment,
            String aiSummary,
            String suggestedAction) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.status = status;
        this.createdAt = createdAt;
        this.studentName = studentName;
        this.studentEmail = studentEmail;
        this.aiSuggestedCategory = aiSuggestedCategory;
        this.priority = priority;
        this.sentiment = sentiment;
        this.aiSummary = aiSummary;
        this.suggestedAction = suggestedAction;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getCategory() {
        return category;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getStudentName() {
        return studentName;
    }

    public String getStudentEmail() {
        return studentEmail;
    }

    public String getAiSuggestedCategory() {
        return aiSuggestedCategory;
    }

    public String getPriority() {
        return priority;
    }

    public String getSentiment() {
        return sentiment;
    }

    public String getAiSummary() {
        return aiSummary;
    }

    public String getSuggestedAction() {
        return suggestedAction;
    }
}
