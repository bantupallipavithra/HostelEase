
package com.hostelease.hostelease.dto;

public class AdminDashboardResponse {

    private long totalStudents;
    private long totalRooms;
    private int totalOccupiedBeds;
    private int totalAvailableBeds;
    private long fullRooms;
    private long pendingComplaints;
    private long resolvedComplaints;

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalRooms() {
        return totalRooms;
    }

    public void setTotalRooms(long totalRooms) {
        this.totalRooms = totalRooms;
    }

    public int getTotalOccupiedBeds() {
        return totalOccupiedBeds;
    }

    public void setTotalOccupiedBeds(int totalOccupiedBeds) {
        this.totalOccupiedBeds = totalOccupiedBeds;
    }

    public int getTotalAvailableBeds() {
        return totalAvailableBeds;
    }

    public void setTotalAvailableBeds(int totalAvailableBeds) {
        this.totalAvailableBeds = totalAvailableBeds;
    }

    public long getFullRooms() {
        return fullRooms;
    }

    public void setFullRooms(long fullRooms) {
        this.fullRooms = fullRooms;
    }

    public long getPendingComplaints() {
        return pendingComplaints;
    }

    public void setPendingComplaints(long pendingComplaints) {
        this.pendingComplaints = pendingComplaints;
    }

    public long getResolvedComplaints() {
        return resolvedComplaints;
    }

    public void setResolvedComplaints(long resolvedComplaints) {
        this.resolvedComplaints = resolvedComplaints;
    }
}
