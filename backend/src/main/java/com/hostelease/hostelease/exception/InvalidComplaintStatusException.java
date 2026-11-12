package com.hostelease.hostelease.exception;

public class InvalidComplaintStatusException extends RuntimeException {

    public InvalidComplaintStatusException(String message) {
        super(message);
    }
}