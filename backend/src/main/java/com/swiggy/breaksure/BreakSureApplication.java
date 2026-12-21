package com.swiggy.breaksure;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BreakSureApplication {

    public static void main(String[] args) {
        SpringApplication.run(BreakSureApplication.class, args);
    }
}

