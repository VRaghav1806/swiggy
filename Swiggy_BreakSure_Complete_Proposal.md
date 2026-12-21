# SWIGGY BREAKSURE
## Food that is ready when your college break begins.

**A campus-specific, capacity-controlled meal reservation and handover system**

**Core proposition:** Students order and pay individually before class or a break. Swiggy shows only meals that a partner can reliably prepare for a selected campus pickup window. Restaurants receive a confirmed preparation list before the break, and students collect their orders through a quick, verified handover point.

> **The promise is simple: reserve your meal before the break, collect it during the break — without standing in the canteen queue or waiting at the college gate.**

---

## 1. Executive summary

College students often have a fixed 10–30 minute break, but food availability and delivery timing are uncertain. A student may spend much of the break travelling to a canteen, waiting in a queue, contacting a delivery partner at the gate, or discovering that a preferred meal is unavailable.

**Swiggy BreakSure** turns a college break into a bookable food-collection window. A college and Swiggy agree on an authorised pickup point. Participating restaurants publish a small set of break-ready meals and the number of orders they can fulfil in each time window. Students select a meal, choose a slot, pay individually and receive a QR pickup pass. The restaurant gets a confirmed order list and prepares against actual demand. Orders are delivered to the approved pickup point in time for the selected window.

The key innovation is not another group cart, discount campaign or delivery-batching algorithm. It is a **capacity-backed promise between the student, restaurant and campus pickup point**.

The first version can be built with simple slot rules, existing Swiggy ordering and payment flows, a basic merchant order summary, existing delivery operations and QR-based collection. It does not need a new app, AI model, smart lockers or a new delivery fleet.

## 2. The specific student problem

The problem is not simply that students want cheaper food. It is that campus food consumption happens inside tight, predictable time windows, while the current food journey is not always designed around those windows.

### Student pain points

1. **Break-time loss:** Students may have only a short break. Travelling to a food outlet and waiting in a queue can consume the entire break.
2. **Uncertain availability:** Popular meals may sell out, or a student may reach the counter only to find that preparation has not started.
3. **Campus access friction:** External delivery partners may be restricted to a gate or designated point, leaving students to coordinate collection themselves.
4. **Unclear timing:** A normal delivery ETA does not necessarily align with a college timetable. A meal arriving too early may get cold; arriving late may make the student miss the break.
5. **Budget pressure:** Students need clearly priced, filling meals. Repeated coupon-based discounts are not a dependable long-term solution.

### The overlooked insight

A campus has a useful, predictable operating pattern: class schedules create recurring meal windows. Restaurants can prepare more reliably when they know **which meals are confirmed, how many are required and when they must reach the campus**.

BreakSure converts that predictable schedule into a simple ordering product.

## 3. The solution: the BreakSure meal window

BreakSure introduces one clear product unit:

**Campus + pickup point + restaurant + collection window + available order capacity.**

For example, a college may offer a 12:45–1:00 PM lunch collection window at its authorised main-block pickup counter. A participating restaurant may list 25 available BreakSure orders for that window. Once those 25 slots are booked, the restaurant is marked full for that window and the next available slot is shown.

This prevents overbooking and gives the restaurant a confirmed workload. Students do not need to coordinate with friends or reach a minimum order count.

### The five parts of BreakSure

#### A. Campus-specific break windows

The college and Swiggy configure a small number of real collection windows based on the campus timetable, such as:

- Morning break
- Lunch break
- Evening break

The student sees only windows that are currently available. The feature remains optional; normal Swiggy ordering continues as usual.

#### B. Capacity-controlled restaurant slots

Each participating restaurant sets a manageable order limit for each window. The limit is based on its preparation capacity and the agreed delivery time.

When a student checks out, one slot is reserved. When capacity is full, the app does not accept more BreakSure orders for that restaurant and window. It displays the next available option instead.

**This is the main operational safeguard:** Swiggy sells only the number of time-bound orders that the restaurant has agreed it can fulfil.

#### C. A small “Break Menu”

Participating restaurants select a few meals that are:

- Affordable and clearly priced.
- Quick and predictable to prepare.
- Suitable for takeaway and short holding periods.
- Easy to package and identify.

The restaurant may create two or three campus-value combinations rather than listing its entire menu. The value comes from simplified preparation and predictable demand, not from Swiggy funding a permanent discount.

Students who want the full restaurant menu can continue using the regular ordering flow.

#### D. Confirmed preparation list

After the order window closes, the restaurant receives one simple preparation summary for that restaurant and slot. For example:

| Meal | Confirmed quantity |
|---|---:|
| Veg rice bowl | 8 |
| Paneer wrap | 6 |
| Chicken roll | 5 |
| **Total** | **19** |

Each order still has its own customer name or order reference, payment, packaging label and status. The summary only helps the restaurant prepare the confirmed quantity in an organised way.

#### E. QR-based campus handover

The college approves one existing location, such as a canteen counter, campus store or authorised gate-side point. No special locker infrastructure is required for the pilot.

Each student receives a unique QR pickup pass. When the order reaches the collection point, the student receives a notification, scans the code and collects the individually sealed meal. The pickup point marks the order as collected.

---

## 4. Exact student journey

1. **Select the campus:** The student verifies their campus through a college email, approved campus link or another lightweight verification method. Swiggy stores only the minimum information needed to associate the account with that campus.
2. **Open BreakSure:** A BreakSure section appears in the Swiggy app for eligible campuses.
3. **Choose a meal and time:** The student selects a participating restaurant, views its Break Menu, and chooses an available collection window and pickup point.
4. **Pay individually:** The student sees the complete price and collection window before paying. No shared cart, group payment or minimum group size is required.
5. **Receive the pickup pass:** The order receives a QR code and a clear status: confirmed, being prepared, dispatched, ready for collection or collected.
6. **Collect during the break:** The student visits the approved point, scans the QR code and collects the sealed order.

**Example:** A student has a 1:00 PM lunch break. At 11:45 AM, they reserve a paneer wrap for the 12:55–1:10 PM window. They pay once, attend class and receive a notification when the food is ready at the campus pickup counter. They collect it using the QR pass instead of joining a long queue or waiting at the gate.

## 5. What is actually innovative?

BreakSure should be pitched as a **time-and-capacity guarantee for campus meals**, not as a new group-ordering or delivery-batching feature.

| Existing approach or feature | What it primarily addresses | BreakSure's distinct contribution |
|---|---|---|
| Group ordering | Several people contribute to a shared order | Every student orders and pays independently. No organiser or shared cart is needed. |
| General order batching | Improves delivery-route efficiency | BreakSure makes the campus collection window and restaurant preparation capacity part of the customer promise. |
| Affordable food collections | Helps users discover lower-priced meals | BreakSure combines a small, predictable campus menu with a confirmed preparation slot. |
| Campus rewards or leaderboards | Encourages collective engagement | BreakSure solves the operational problem of having the meal ready and available at the correct campus point. |
| Office-focused food collections | Serves workplace food occasions | BreakSure is configured around college timetables, campus access rules, student collection windows and authorised campus handover. |

### The differentiating mechanism: the BreakSure Slot Contract

Every BreakSure order is linked to five fields:

- `campus_id`
- `pickup_point_id`
- `restaurant_id`
- `collection_slot_id`
- `order_capacity`

The slot is offered only while the restaurant has capacity. The student receives a specific collection window, not merely a generic delivery estimate. The restaurant receives confirmed demand before preparation. The campus pickup point receives an identifiable order and a secure handover code.

This is a simple but meaningful change: **Swiggy is not only accepting an order; it is coordinating the conditions required for that order to be collected during a student's limited break.**

## 6. Simple operating model

### Before launch

- The college approves one pickup point and confirms the campus access procedure.
- Swiggy onboards two or three nearby restaurants for the pilot.
- Each restaurant agrees on a short Break Menu, preparation lead time and maximum number of orders per slot.
- The college and Swiggy configure two or three collection windows.
- One existing campus counter or partner outlet is nominated to manage QR handover.

### During each collection window

1. Students place individual paid orders.
2. The system reserves capacity for each successful order.
3. At the agreed cutoff, the restaurant receives its confirmed order summary.
4. The restaurant prepares and labels each order separately.
5. Existing Swiggy delivery operations transport the orders to the approved campus point. Where a participating vendor is already inside the campus, the vendor can hand the order directly to the point.
6. Students collect using their individual QR passes.

### Important operating rule

**Never delay a confirmed order just to attract more orders.** A BreakSure slot has a defined cutoff and preparation plan. Once the cutoff is reached, the confirmed orders are fulfilled. The pilot should not depend on a minimum number of students joining a batch.

---

## 7. How the technical solution stays simple

BreakSure does not require a new AI platform or a complex prediction engine. The first version can be implemented with ordinary product and backend rules.

### Minimum technical components

| Component | Minimum responsibility |
|---|---|
| Student app screen | Show eligible restaurants, Break Menu, open collection windows, price and pickup point. |
| Campus configuration | Store approved campuses, collection points and time windows. |
| Slot capacity | Track how many orders a restaurant can accept in each window. |
| Order tagging | Attach campus, restaurant, pickup point and collection slot to each order. |
| Merchant summary | Show confirmed quantities and the individual orders to prepare. |
| Delivery instruction | Route the prepared orders to the approved campus pickup point. |
| QR handover | Verify the correct order and mark it as collected. |
| Notifications | Inform students when the order is confirmed, dispatched and ready. |

### Basic slot logic

```text
When a student places a BreakSure order:
    Check whether the selected slot is still open.
    Check whether the restaurant has remaining capacity.
    If capacity is available:
        Confirm payment.
        Reserve one slot.
        Attach the campus, restaurant and pickup-point details.
    Otherwise:
        Show the next available collection window.

At the preparation cutoff:
    Send the restaurant the confirmed order list.
    Restaurant prepares and labels each individual order.
    Delivery is assigned to the approved campus pickup point.

At collection:
    Scan the student's unique QR code.
    Verify the order.
    Mark it as collected.
```

### Simple order grouping key

Orders can be listed together for the restaurant using:

```text
campus_id + restaurant_id + collection_slot_id
```

This creates a preparation summary without merging customer orders or payments. The delivery team can use existing Swiggy routing and batching capabilities wherever they are suitable. BreakSure does not claim to invent delivery batching.

### What is deliberately NOT required in version 1

- No generative AI or machine-learning model.
- No new delivery fleet.
- No dark store or food warehouse.
- No smart lockers or expensive hardware.
- No blockchain, token system or separate student wallet.
- No group cart, group payment or minimum group-order threshold.
- No dynamic pricing that changes after a student has paid.

A later version may use historical order data to suggest better slot capacities, but it should be added only after the pilot produces reliable data.

---

## 8. Failure cases and safeguards

| Possible failure | Practical safeguard |
|---|---|
| Restaurant receives more orders than it can prepare | Set a per-slot capacity limit and stop accepting orders when it is full. |
| Restaurant is late | Track preparation and dispatch status. If the promised window is missed, notify the student and apply a clearly defined service-recovery policy, such as a fee credit or refund under the pilot terms. |
| Too few students place orders | Fulfil every confirmed order. Do not cancel or delay it because a batch target was not reached. |
| Orders are mixed up | Use individual sealed packaging, readable order labels and unique QR pickup codes. |
| Student arrives after the collection window | Show the collection deadline and provide a clear short grace period. Uncollected-food handling must be agreed with the campus and merchant in advance. |
| Campus security does not permit riders inside | Use one college-approved gate-side or internal handover point. No unauthorised campus entry is required. |
| Pickup point becomes crowded | Release orders in a defined collection window, display a simple queue instruction and limit the number of orders assigned to that point at one time. |
| Food quality declines while waiting | Align preparation and dispatch with the collection window; use suitable packaging and avoid preparing meals too early. |
| Student's timetable changes | Allow cancellation or changes before the restaurant's preparation cutoff, subject to a transparent policy. |
| Campus participation is weak | Pause future slots or reduce participating windows based on actual usage. Do not subsidise unproven demand indefinitely. |
| Delivery batching reduces rider earnings | Monitor delivery-partner earnings per active hour and preserve fair payout for the work performed. |

---

## 9. Value created for every stakeholder

### Students

- Spend more of their break eating and less time queuing or coordinating.
- Know the collection window and pickup location before paying.
- Access clearly priced meals designed for student budgets.
- Retain individual meal choice and independent payment.

### Restaurants

- Receive confirmed demand before preparing the food.
- See a clear quantity summary for each time window.
- Plan staff and ingredients more reliably.
- Reach a concentrated student customer base without depending entirely on walk-in demand.

### Colleges

- Provide an organised food collection arrangement.
- Reduce unmanaged delivery-partner movement inside campus.
- Offer students another food option without building a new canteen.
- Retain control over approved pickup locations and access rules.

### Delivery partners

- Deliver to a known, approved point instead of coordinating multiple individual campus destinations.
- Receive clearer delivery instructions.
- Avoid unauthorised campus entry and repeated gate-level calls.

### Swiggy

- Build a distinct campus use case around predictable student schedules.
- Potentially increase order frequency among students who avoid conventional delivery during short breaks.
- Improve restaurant planning and last-mile utilisation where order density supports it.
- Build repeat behaviour through dependable utility rather than relying only on discounts.

---

## 10. Business model and affordability

BreakSure should not depend on Swiggy continuously paying for student discounts.

### Revenue and economic logic

1. **Existing marketplace economics:** Restaurant orders continue through Swiggy's normal marketplace and payment model.
2. **Campus-value meals:** Restaurants may offer two or three fixed-price combinations in exchange for predictable, scheduled student demand. Any price advantage should be negotiated with the restaurant and visible before checkout.
3. **Operational efficiency:** A known pickup point and planned preparation window may reduce failed handovers, waiting and unnecessary delivery movement. Any savings must be measured before being used to fund lower customer charges.
4. **Repeat usage:** A reliable meal collection experience can bring students back for routine breakfast, lunch and evening breaks.

### Simple unit-economics test

Compare BreakSure with similar conventional orders in the same campus area.

```text
BreakSure cost per completed order =
    (delivery cost + pickup-point handling cost + support/recovery cost)
    / number of successfully collected orders
```

The pilot is commercially promising only if the student price is competitive, restaurants earn an acceptable return, delivery-partner outcomes remain fair and Swiggy's cost per completed order is sustainable.

A lower student price is a possible outcome of better operating economics, not an assumption built into the proposal.

---

## 11. Pilot plan: prove one campus before scaling

### Pilot selection

Choose a college with:

- A predictable timetable and clearly defined breaks.
- An authorised pickup point near a campus entrance or central canteen.
- At least two nearby restaurants willing to participate.
- A meaningful number of students who currently use nearby food outlets or delivery.
- College management willing to support a controlled pilot.

### Four-week pilot

| Stage | What happens | Output |
|---|---|---|
| Week 0: Validation | Interview students, observe existing queues and delivery handovers, speak to restaurants and college administration. | Confirm the problem and select the pickup point. |
| Week 1: Setup | Onboard two or three restaurants, configure two collection windows and set slot capacities. | Working minimum viable product. |
| Weeks 2–3: Live pilot | Accept individual paid orders, provide preparation summaries and operate QR collection. | Actual ordering, timing and cost data. |
| Week 4: Evaluation | Compare BreakSure with normal campus orders and review feedback from all stakeholders. | Go, modify or stop decision. |

### Validation before building

Conduct a short campus study with approximately 100–150 students, including hostellers and day scholars, and interview 5–8 nearby food outlets. These are proposed research sample sizes, not claims about completed research.

Ask students about their most recent food purchase: how long they waited, what they paid in total, whether they had to leave campus or collect at a gate, and whether a scheduled collection point would genuinely help. Ask restaurants about preparation capacity, peak-hour load, acceptable order cutoffs and viable fixed-price combinations.

Do not proceed merely because students say the idea sounds useful. Look for actual willingness to place a paid order in a specific collection window.

## 12. Success metrics

The following are proposed pilot measures. Targets should be finalised after a baseline is recorded.

| Metric | What it tests |
|---|---|
| Percentage of orders ready within the promised window | Whether BreakSure delivers its central promise. |
| Median student collection time | Whether it reduces queue and handover friction. |
| Cost per successfully collected order | Whether the model makes business sense for Swiggy. |
| Student repeat-order rate | Whether the benefit is strong enough to create a habit. |
| Restaurant preparation accuracy | Whether confirmed order summaries improve execution. |
| Cancellation, refund and missed-window rate | Whether the service is dependable. |
| Food-quality complaints | Whether timed preparation and handover preserve quality. |
| Delivery-partner earnings per active hour | Whether operational improvements are fair to delivery partners. |
| Restaurant contribution per BreakSure order | Whether restaurant participation is sustainable. |

**Suggested pilot ambition:** Aim for at least 90% of orders to be ready within the promised collection window and test whether the cost per completed order can improve by 10% against comparable conventional campus orders. These are hypotheses to test, not guaranteed outcomes.

## 13. Scale-up strategy

Scale only after the first campus demonstrates that students use the service repeatedly and that all operating partners benefit.

1. **Campus 1:** One pickup point, two or three restaurants and two meal windows.
2. **Campus cluster:** Add more restaurants and a second approved pickup point only when the first point reaches sustainable capacity.
3. **Multiple campuses:** Reuse the same campus configuration, slot-capacity and QR handover model in other colleges.
4. **Optional intelligence layer:** After enough operational data is collected, use simple demand forecasts to recommend restaurant slot limits and collection windows. The forecasting layer is an enhancement, not a dependency.

---

## 14. Why Swiggy should build it

Swiggy already understands food ordering, merchant onboarding, payments, delivery operations and customer support. BreakSure builds on those capabilities and addresses a narrower, clearly defined moment in a student's day: the short college break.

It is not asking Swiggy to create another marketplace or deploy a new fleet. It asks Swiggy to coordinate four things that are usually disconnected: the college timetable, restaurant preparation capacity, delivery to an authorised campus point and student collection.

The strongest business case is the combination of **predictable demand for restaurants, reliable collection for students and a measurable campus operating model for Swiggy**.

## 15. Final pitch

> College students do not just need food at a lower price. They need food that fits into the few minutes they actually have.
>
> Today, a short college break can be consumed by walking to a canteen, waiting in a queue or coordinating a delivery at the campus gate. At the same time, nearby restaurants do not always know how much food they should prepare or exactly when campus demand will arrive.
>
> **Swiggy BreakSure turns the college break into a bookable meal window.** Students choose a meal, select their break-time collection slot and pay individually. Restaurants accept only the number of orders they can prepare, receive a confirmed preparation list and send the meals to one college-approved pickup point. Students collect their individually packed orders using a QR pass.
>
> There is no shared cart, no need to gather a group, no minimum order threshold and no expensive new infrastructure. The first version uses simple slot capacity, existing Swiggy ordering and delivery capabilities, and QR-based handover.
>
> Students gain time and certainty. Restaurants gain predictable demand. Colleges gain an organised collection point. Swiggy gains a repeatable campus use case that can be measured and scaled.
>
> **We are not asking students to plan their break around food. We are making food ready around their break.**

---

## 16. Research notes and positioning safeguards

The proposal has been shaped to avoid claiming that Swiggy has never worked on campus food or delivery batching. Publicly available Swiggy material already describes adjacent initiatives:

- **Swiggy Launchpad (2019):** Swiggy described campus canteen ordering, queue avoidance and pre-ordering takeaways from nearby restaurants. BreakSure must therefore not claim that campus ordering or campus pre-ordering is entirely new. Its proposed distinction is the explicit, capacity-controlled collection-window promise and linked preparation/handover workflow.
- **Group Ordering:** Swiggy has described a feature that lets multiple people contribute to a shared order. BreakSure does not require a shared cart or organiser; each student completes an independent order.
- **Eco Saver:** Swiggy has described opt-in order batching and route optimisation. BreakSure does not claim to invent batching; existing delivery optimisation may support the fulfilment where appropriate.
- **DeskEats:** Swiggy has described a curated office-food experience across tech parks and business centres. BreakSure focuses on college-specific break windows, campus-approved collection points and restaurant slot capacity.
- **Campus Streaks and EatRight:** Swiggy has used campus-level engagement and healthy-food initiatives. BreakSure's core purpose is operational certainty at meal collection, not a leaderboard or reward challenge.
- **Toing and 99 Store:** Swiggy has developed affordability propositions. BreakSure should complement these through predictable campus demand and restaurant-defined value meals, not position itself as another cheap-food marketplace.

**Important:** This is a product proposal, not a patentability or freedom-to-operate opinion. Before presenting it as a completely new Swiggy product, validate internally whether any current or planned Swiggy feature already offers the same slot-capacity reservation, preparation cutoff and campus pickup commitment.

### Sources reviewed

1. [Swiggy Launchpad — campus ordering and pre-ordering (Swiggy Diaries, 8 January 2019)](https://blog.swiggy.com/life-at-swiggy/become-a-campus-ceo-with-swiggy-launchpad/)
2. [Swiggy Group Ordering — product background (Swiggy Diaries, 31 August 2024)](https://blog.swiggy.com/life-at-swiggy/heres-how-swiggy-built-the-group-ordering-feature/)
3. [Swiggy DeskEats — office-focused food experience (Swiggy, 28 August 2025)](https://www.swiggy.com/corporate/press-release/swiggys-deskeats-goes-live-in-7000-tech-parks-across-30-cities-offers-a-office-friendly-dishes-to-indias-work-desks/)
4. [Swiggy Campus Streaks expansion (Swiggy press release via PR Newswire, 3 September 2025)](https://www.prnewswire.com/in/news-releases/swiggy-expands-campus-streaks-a-new-initiative-that-provides-a-fun-way-for-college-students-to-order-and-win-together-302545065.html)
5. [Swiggy Q4 FY2026 Shareholders' Letter (8 May 2026)](https://www.swiggy.com/corporate/wp-content/uploads/2026/05/Q4-FY2026-Shareholder-letter.pdf)
6. [Campus EatRight trends and leaderboard (Business Standard, 13 November 2026)](https://www.business-standard.com/companies/news/swiggy-eatright-college-students-health-food-orders-2026-126111300854_1.html)
7. [Swiggy FY2025–26 BRSR report — Eco Saver and delivery optimisation](https://www.swiggy.com/corporate/wp-content/uploads/2026/12/SWIGGY-BRSR-REPORT-FY26-2.pdf)

---

**Proposal status:** Concept for campus validation and a controlled pilot. All adoption, timing, savings and unit-economics outcomes must be measured; none are presented as achieved results.
