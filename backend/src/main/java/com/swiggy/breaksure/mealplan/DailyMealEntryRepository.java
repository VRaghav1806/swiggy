package com.swiggy.breaksure.mealplan;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyMealEntryRepository extends JpaRepository<DailyMealEntry, Long> {
    List<DailyMealEntry> findByStudentIdAndSlotDateOrderByCollectionWindowIdAsc(Long studentId, LocalDate slotDate);
    List<DailyMealEntry> findByStudentIdAndSlotDateBetweenOrderBySlotDateDescCollectionWindowIdAsc(
            Long studentId, LocalDate from, LocalDate to);
    Optional<DailyMealEntry> findByStudentIdAndSlotDateAndCollectionWindowId(
            Long studentId, LocalDate slotDate, Long collectionWindowId);
    Optional<DailyMealEntry> findByOrderId(Long orderId);
}

