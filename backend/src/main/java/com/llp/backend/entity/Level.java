package com.llp.backend.entity;

public enum Level {
    A1, A2, B1, B2, C1, C2;

    public String tone() {
        if (this == A1 || this == A2) return "beginner";
        if (this == B1 || this == B2) return "intermediate";
        return "advanced";
    }
}
