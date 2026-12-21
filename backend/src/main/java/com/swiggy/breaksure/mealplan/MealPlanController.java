package com.swiggy.breaksure.mealplan;

import com.swiggy.breaksure.auth.UserPrincipal;
import com.swiggy.breaksure.common.ApiResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/v1/student/meal-plan")
@PreAuthorize("hasRole('STUDENT')")
public class MealPlanController {

    private final MealPlanService mealPlanService;

    public MealPlanController(MealPlanService mealPlanService) {
        this.mealPlanService = mealPlanService;
    }

    public record UpsertTemplateRequest(
            @NotNull Long slotInstanceId,
            @NotNull Long menuItemId,
            @Min(1) int quantity
    ) {}

    public record SwapDailyRequest(
            @NotNull Long slotInstanceId,
            @NotNull Long menuItemId,
            @Min(1) int quantity
    ) {}

    @GetMapping("/templates")
    public ApiResponse<List<MealPlanService.TemplateViewDto>> getTemplates(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(mealPlanService.getStudentTemplates(principal.userId()));
    }

    @PostMapping("/templates")
    public ApiResponse<MealPlanTemplate> saveTemplate(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpsertTemplateRequest req) {
        return ApiResponse.ok(mealPlanService.upsertTemplate(
                principal.userId(), req.slotInstanceId(), req.menuItemId(), req.quantity()));
    }

    @PatchMapping("/templates/{templateId}")
    public ApiResponse<String> toggleTemplate(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long templateId,
            @RequestParam boolean active) {
        mealPlanService.toggleTemplate(principal.userId(), templateId, active);
        return ApiResponse.ok("UPDATED");
    }

    @GetMapping("/daily")
    public ApiResponse<List<MealPlanService.DailyMealViewDto>> getDailySchedule(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) LocalDate date) {
        LocalDate target = date != null ? date : LocalDate.now();
        return ApiResponse.ok(mealPlanService.getDailySchedule(principal.userId(), target));
    }

    @PostMapping("/daily/{entryId}/skip")
    public ApiResponse<MealPlanService.DailyMealViewDto> skipMeal(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long entryId) {
        return ApiResponse.ok(mealPlanService.skipDailyMeal(principal.userId(), entryId));
    }

    @PostMapping("/daily/{entryId}/swap")
    public ApiResponse<MealPlanService.DailyMealViewDto> swapMeal(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long entryId,
            @Valid @RequestBody SwapDailyRequest req) {
        return ApiResponse.ok(mealPlanService.swapDailyMeal(
                principal.userId(), entryId, req.slotInstanceId(), req.menuItemId(), req.quantity()));
    }

    @GetMapping("/monthly-bill")
    public ApiResponse<MealPlanService.MonthlyBillSummaryDto> getMonthlyBill(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String month) {
        YearMonth ym = month != null ? YearMonth.parse(month) : YearMonth.now();
        return ApiResponse.ok(mealPlanService.getMonthlyBill(principal.userId(), ym));
    }

    @PostMapping("/monthly-bill/settle")
    public ApiResponse<MealPlanService.MonthlyBillSummaryDto> settleMonthlyBill(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String month) {
        YearMonth ym = month != null ? YearMonth.parse(month) : YearMonth.now();
        return ApiResponse.ok(mealPlanService.settleMonthlyBill(principal.userId(), ym));
    }
}

