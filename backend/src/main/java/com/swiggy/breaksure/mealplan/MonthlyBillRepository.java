package com.swiggy.breaksure.mealplan;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface MonthlyBillRepository extends JpaRepository<MonthlyBill, Long> {
    Optional<MonthlyBill> findByStudentIdAndBillingMonth(Long studentId, String billingMonth);
}

