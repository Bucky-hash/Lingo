package com.llp.backend.entity;

public enum Category {
    NEWS("News"),
    MOVIES_TV("Movies & TV"),
    SONGS("Songs"),
    BUSINESS("Business"),
    TRAVEL("Travel"),
    DAILY_LIFE("Daily Life");

    private final String label;

    Category(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
