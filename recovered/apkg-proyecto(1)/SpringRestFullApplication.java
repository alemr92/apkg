package com.example.full;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class SpringRestFullApplication {
    public static void main(String[] args) {
        SpringApplication.run(SpringRestFullApplication.class, args);
    }
}
