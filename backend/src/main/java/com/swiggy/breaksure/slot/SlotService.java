package com.swiggy.breaksure.slot;

import com.swiggy.breaksure.campus.*;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.restaurant.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SlotService {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");

    private final SlotInstanceRepository slotRepository;
    private final RestaurantCampusLinkRepository linkRepository;
    private final RestaurantRepository restaurantRepository;
    private final CollectionWindowRepository windowRepository;
    private final PickupPointRepository pickupPointRepository;

    public SlotService(
            SlotInstanceRepository slotRepository,
            RestaurantCampusLinkRepository linkRepository,
            RestaurantRepository restaurantRepository,
            CollectionWindowRepository windowRepository,
            PickupPointRepository pickupPointRepository) {
        this.slotRepository = slotRepository;
        this.linkRepository = linkRepository;
        this.restaurantRepository = restaurantRepository;
        this.windowRepository = windowRepository;
        this.pickupPointRepository = pickupPointRepository;
    }

    public record SlotViewDto(
            Long id,
            Long campusId,
            Long pickupPointId,
            String pickupPointName,
            String pickupPointLocation,
            Long restaurantId,
            String restaurantName,
            Long collectionWindowId,
            String windowName,
            LocalDate slotDate,
            Instant windowStartAt,
            Instant windowEndAt,
            Instant orderCutoffAt,
            int maxCapacity,
            int reservedCount,
            int confirmedCount,
            int remainingCapacity,
            String status
    ) {}

    @Transactional
    public int generateSlotsForDate(LocalDate date) {
        int created = 0;
        List<RestaurantCampusLink> links = linkRepository.findByIsActiveTrue();
        Map<Long, Restaurant> restaurants = restaurantRepository.findAll().stream()
                .collect(Collectors.toMap(Restaurant::getId, r -> r));

        for (RestaurantCampusLink link : links) {
            Restaurant r = restaurants.get(link.getRestaurantId());
            if (r == null || !"APPROVED".equals(r.getApprovalStatus())) {
                continue;
            }
            List<CollectionWindow> windows = windowRepository.findByCampusIdAndIsActiveTrue(link.getCampusId());
            for (CollectionWindow w : windows) {
                boolean exists = slotRepository.existsByRestaurantIdAndPickupPointIdAndCollectionWindowIdAndSlotDate(
                        link.getRestaurantId(), link.getPickupPointId(), w.getId(), date);
                if (exists) {
                    continue;
                }
                Instant startAt = date.atTime(w.getStartTime()).atZone(IST).toInstant();
                Instant endAt = date.atTime(w.getEndTime()).atZone(IST).toInstant();
                Instant cutoffAt = startAt.minusSeconds(w.getDefaultCutoffMinutes() * 60L);

                SlotInstance slot = new SlotInstance();
                slot.setCampusId(link.getCampusId());
                slot.setPickupPointId(link.getPickupPointId());
                slot.setRestaurantId(link.getRestaurantId());
                slot.setCollectionWindowId(w.getId());
                slot.setSlotDate(date);
                slot.setWindowStartAt(startAt);
                slot.setWindowEndAt(endAt);
                slot.setOrderCutoffAt(cutoffAt);
                slot.setMaxCapacity(link.getDefaultSlotCapacity());
                slot.setStatus("OPEN");
                slotRepository.save(slot);
                created++;
            }
        }
        return created;
    }

    public List<SlotViewDto> getCampusSlots(Long campusId, LocalDate date) {
        List<SlotInstance> slots = slotRepository.findByCampusIdAndSlotDateOrderByWindowStartAtAsc(campusId, date);
        if (slots.isEmpty() && !date.isBefore(LocalDate.now())) {
            generateSlotsForDate(date);
            slots = slotRepository.findByCampusIdAndSlotDateOrderByWindowStartAtAsc(campusId, date);
        }
        return enrichSlots(slots);
    }

    public List<SlotViewDto> getRestaurantSlots(Long restaurantId, LocalDate date) {
        return enrichSlots(slotRepository.findByRestaurantIdAndSlotDateOrderByWindowStartAtAsc(restaurantId, date));
    }

    @Transactional
    public SlotInstance updateSlotCapacity(Long restaurantId, Long slotId, Integer maxCapacity, String status) {
        SlotInstance slot = slotRepository.findByIdForUpdate(slotId)
                .filter(s -> s.getRestaurantId().equals(restaurantId))
                .orElseThrow(() -> BreakSureException.notFound("Slot not found."));

        if (maxCapacity != null) {
            int used = slot.getReservedCount() + slot.getConfirmedCount();
            if (maxCapacity < used) {
                throw BreakSureException.conflict("CAPACITY_TOO_LOW",
                        "Cannot set capacity below current reserved + confirmed orders (" + used + ").");
            }
            PickupPoint pp = pickupPointRepository.findById(slot.getPickupPointId())
                    .orElseThrow(() -> BreakSureException.notFound("Pickup point not found."));
            if (maxCapacity > pp.getMaxConcurrentOrders()) {
                throw BreakSureException.badRequest("EXCEEDS_PICKUP_CAP",
                        "Max capacity exceeds pickup point limit of " + pp.getMaxConcurrentOrders());
            }
            slot.setMaxCapacity(maxCapacity);
        }
        if (status != null && (status.equals("OPEN") || status.equals("PAUSED"))) {
            slot.setStatus(status);
        }
        return slotRepository.save(slot);
    }

    private List<SlotViewDto> enrichSlots(List<SlotInstance> slots) {
        Map<Long, PickupPoint> pps = pickupPointRepository.findAll().stream()
                .collect(Collectors.toMap(PickupPoint::getId, p -> p));
        Map<Long, Restaurant> rests = restaurantRepository.findAll().stream()
                .collect(Collectors.toMap(Restaurant::getId, r -> r));
        Map<Long, CollectionWindow> wins = windowRepository.findAll().stream()
                .collect(Collectors.toMap(CollectionWindow::getId, w -> w));

        return slots.stream().map(s -> {
            PickupPoint pp = pps.get(s.getPickupPointId());
            Restaurant r = rests.get(s.getRestaurantId());
            CollectionWindow w = wins.get(s.getCollectionWindowId());
            return new SlotViewDto(
                    s.getId(),
                    s.getCampusId(),
                    s.getPickupPointId(),
                    pp != null ? pp.getName() : "",
                    pp != null ? pp.getLocationDetails() : "",
                    s.getRestaurantId(),
                    r != null ? r.getName() : "",
                    s.getCollectionWindowId(),
                    w != null ? w.getName() : "",
                    s.getSlotDate(),
                    s.getWindowStartAt(),
                    s.getWindowEndAt(),
                    s.getOrderCutoffAt(),
                    s.getMaxCapacity(),
                    s.getReservedCount(),
                    s.getConfirmedCount(),
                    s.getRemainingCapacity(),
                    s.getStatus()
            );
        }).toList();
    }
}

