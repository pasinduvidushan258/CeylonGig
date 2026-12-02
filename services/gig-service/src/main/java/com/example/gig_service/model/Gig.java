package com.example.gig_service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "gigs")
public class Gig {
    @Id
    private String id;
}
