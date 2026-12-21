package com.swiggy.breaksure.common;

import org.springframework.http.HttpStatus;

public class BreakSureException extends RuntimeException {
    private final HttpStatus status;
    private final String errorCode;

    public BreakSureException(HttpStatus status, String errorCode, String message) {
        super(message);
        this.status = status;
        this.errorCode = errorCode;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public static BreakSureException notFound(String message) {
        return new BreakSureException(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
    }

    public static BreakSureException conflict(String errorCode, String message) {
        return new BreakSureException(HttpStatus.CONFLICT, errorCode, message);
    }

    public static BreakSureException badRequest(String errorCode, String message) {
        return new BreakSureException(HttpStatus.BAD_REQUEST, errorCode, message);
    }

    public static BreakSureException forbidden(String errorCode, String message) {
        return new BreakSureException(HttpStatus.FORBIDDEN, errorCode, message);
    }

    public static BreakSureException unauthorized(String message) {
        return new BreakSureException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", message);
    }
}

