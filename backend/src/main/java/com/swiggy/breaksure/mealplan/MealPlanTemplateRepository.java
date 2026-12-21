package com.swiggy.breaksure.mealplan;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MealPlanTemplateRepository extends JpaRepository<MealPlanTemplate, Long> {
    List<MealPlanTemplate> findByStudentIdOrderByCollectionWindowIdAsc(Long studentId);
    List<MealPlanTemplate> findByIsActiveTrue();
    Optional<MealPlanTemplate> findByStudentIdAndCollectionWindowId(Long studentId, Long collectionWindowId);
    long countByRestaurantIdAndIsActiveTrue(Long restaurantId);
}

