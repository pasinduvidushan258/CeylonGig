package com.example.chat_service.exception;

public class AttachmentStorageException extends RuntimeException {
    public AttachmentStorageException(String message) {
        super(message);
    }

    public AttachmentStorageException(String message, Throwable cause) {
        super(message, cause);
    }
}
