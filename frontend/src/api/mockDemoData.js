const now = Date.now();
const min = 60 * 1000;
const todayStr = new Date().toISOString().slice(0, 10);
const tomorrowStr = new Date(now + 86400000).toISOString().slice(0, 10);
const currentMonth = todayStr.slice(0, 7);

function daysAgo(n) {
  return new Date(now - n * 86400000).toISOString().slice(0, 10);
}

export const DEMO_USERS = {
  'aarav@iitb.ac.in': {
    userId: 1,
    fullName: 'Aarav Sharma',
    email: 'aarav@iitb.ac.in',
    role: 'STUDENT',
    campusId: 1,
    campusName: 'IIT Bombay',
    restaurantId: null,
    pickupPointId: null,
  },
  'owner1@freshbowls.in': {
    userId: 2,
    fullName: 'FreshBowls Owner',
    email: 'owner1@freshbowls.in',
    role: 'RESTAURANT_OWNER',
    campusId: null,
    campusName: null,
    restaurantId: 1,
    pickupPointId: null,
  },
  'staff@iitb.ac.in': {
    userId: 3,
    fullName: 'Ramesh Pickup Attendant',
    email: 'staff@iitb.ac.in',
    role: 'PICKUP_STAFF',
    campusId: null,
    campusName: null,
    restaurantId: null,
    pickupPointId: 1,
  },
  'campus@iitb.ac.in': {
    userId: 4,
    fullName: 'IITB Campus Admin',
    email: 'campus@iitb.ac.in',
    role: 'CAMPUS_ADMIN',
    campusId: 1,
    campusName: 'IIT Bombay',
    restaurantId: null,
    pickupPointId: null,
  },
  'admin@swiggy.in': {
    userId: 5,
    fullName: 'Swiggy Operations Admin',
    email: 'admin@swiggy.in',
    role: 'SWIGGY_ADMIN',
    campusId: null,
    campusName: null,
    restaurantId: null,
    pickupPointId: null,
  },
};

const demoSlots = [
  {
    id: 101,
    campusId: 1,
    pickupPointId: 1,
    pickupPointName: 'Main Gate BreakSure Counter',
    pickupPointLocation: 'Beside Main Gate Security Booth #2',
    restaurantId: 1,
    restaurantName: 'FreshBowls Express',
    collectionWindowId: 2,
    windowName: 'Lunch Break',
    slotDate: todayStr,
    windowStartAt: new Date(now + 150 * min).toISOString(),
    windowEndAt: new Date(now + 180 * min).toISOString(),
    orderCutoffAt: new Date(now + 90 * min).toISOString(),
    maxCapacity: 25,
    reservedCount: 1,
    confirmedCount: 14,
    remainingCapacity: 10,
    status: 'OPEN',
  },
  {
    id: 102,
    campusId: 1,
    pickupPointId: 1,
    pickupPointName: 'Main Gate BreakSure Counter',
    pickupPointLocation: 'Beside Main Gate Security Booth #2',
    restaurantId: 2,
    restaurantName: 'CampusBites Kitchen',
    collectionWindowId: 2,
    windowName: 'Lunch Break',
    slotDate: todayStr,
    windowStartAt: new Date(now + 150 * min).toISOString(),
    windowEndAt: new Date(now + 180 * min).toISOString(),
    orderCutoffAt: new Date(now + 90 * min).toISOString(),
    maxCapacity: 20,
    reservedCount: 0,
    confirmedCount: 8,
    remainingCapacity: 12,
    status: 'OPEN',
  },
  {
    id: 103,
    campusId: 1,
    pickupPointId: 1,
    pickupPointName: 'Main Gate BreakSure Counter',
    pickupPointLocation: 'Beside Main Gate Security Booth #2',
    restaurantId: 2,
    restaurantName: 'CampusBites Kitchen',
    collectionWindowId: 4,
    windowName: 'Dinner Mess Window',
    slotDate: todayStr,
    windowStartAt: new Date(now + 360 * min).toISOString(),
    windowEndAt: new Date(now + 405 * min).toISOString(),
    orderCutoffAt: new Date(now + 240 * min).toISOString(),
    maxCapacity: 30,
    reservedCount: 0,
    confirmedCount: 11,
    remainingCapacity: 19,
    status: 'OPEN',
  },
  {
    id: 104,
    campusId: 1,
    pickupPointId: 1,
    pickupPointName: 'Main Gate BreakSure Counter',
    pickupPointLocation: 'Beside Main Gate Security Booth #2',
    restaurantId: 1,
    restaurantName: 'FreshBowls Express',
    collectionWindowId: 4,
    windowName: 'Dinner Mess Window',
    slotDate: todayStr,
    windowStartAt: new Date(now + 360 * min).toISOString(),
    windowEndAt: new Date(now + 405 * min).toISOString(),
    orderCutoffAt: new Date(now + 240 * min).toISOString(),
    maxCapacity: 25,
    reservedCount: 0,
    confirmedCount: 9,
    remainingCapacity: 16,
    status: 'OPEN',
  },
];

const demoMenus = {
  1: [
    { id: 1, restaurantId: 1, name: 'Veg Rice Bowl', description: 'Steamed rice with spiced paneer & veggies', pricePaise: 9900, veg: true, available: true },
    { id: 2, restaurantId: 1, name: 'Paneer Tikka Wrap', description: 'Whole wheat wrap with smoky paneer', pricePaise: 11900, veg: true, available: true },
    { id: 3, restaurantId: 1, name: 'Classic Chicken Roll', description: 'Grilled chicken & mint mayo roll', pricePaise: 12900, veg: false, available: true },
  ],
  2: [
    { id: 4, restaurantId: 2, name: 'Masala Dosa Box', description: '2 crispy dosas with sambar & chutney', pricePaise: 8900, veg: true, available: true },
    { id: 5, restaurantId: 2, name: 'Chole Kulche Meal', description: '2 soft kulchas with spiced chole', pricePaise: 9500, veg: true, available: true },
  ],
};

let demoTemplates = [
  {
    id: 1,
    collectionWindowId: 2,
    windowName: 'Lunch Break',
    startTime: '12:45',
    endTime: '13:15',
    cutoffMinutes: 120,
    restaurantId: 1,
    restaurantName: 'FreshBowls Express',
    pickupPointId: 1,
    breakMenuItemId: 1,
    mealName: 'Veg Rice Bowl',
    unitPricePaise: 9900,
    quantity: 1,
    active: true,
  },
  {
    id: 2,
    collectionWindowId: 4,
    windowName: 'Dinner Mess Window',
    startTime: '19:45',
    endTime: '20:30',
    cutoffMinutes: 120,
    restaurantId: 2,
    restaurantName: 'CampusBites Kitchen',
    pickupPointId: 1,
    breakMenuItemId: 5,
    mealName: 'Chole Kulche Meal',
    unitPricePaise: 9500,
    quantity: 1,
    active: true,
  },
];

let demoDailyEntries = [
  {
    id: 9001,
    slotDate: todayStr,
    collectionWindowId: 2,
    windowName: 'Lunch Break',
    slotInstanceId: 101,
    restaurantId: 1,
    restaurantName: 'FreshBowls Express',
    breakMenuItemId: 1,
    mealName: 'Veg Rice Bowl',
    unitPricePaise: 9900,
    quantity: 1,
    totalPaise: 9900,
    status: 'SCHEDULED',
    orderId: 5002,
    pickupToken: 'DEMO_QR_TOKEN_BS_1002',
    orderCutoffAt: new Date(now + 90 * min).toISOString(),
    canModify: true,
  },
  {
    id: 9002,
    slotDate: todayStr,
    collectionWindowId: 4,
    windowName: 'Dinner Mess Window',
    slotInstanceId: 103,
    restaurantId: 2,
    restaurantName: 'CampusBites Kitchen',
    breakMenuItemId: 5,
    mealName: 'Chole Kulche Meal',
    unitPricePaise: 9500,
    quantity: 1,
    totalPaise: 9500,
    status: 'SCHEDULED',
    orderId: 5003,
    pickupToken: 'DEMO_QR_TOKEN_BS_1003',
    orderCutoffAt: new Date(now + 240 * min).toISOString(),
    canModify: true,
  },
  {
    id: 9003,
    slotDate: tomorrowStr,
    collectionWindowId: 2,
    windowName: 'Lunch Break',
    slotInstanceId: 101,
    restaurantId: 1,
    restaurantName: 'FreshBowls Express',
    breakMenuItemId: 1,
    mealName: 'Veg Rice Bowl',
    unitPricePaise: 9900,
    quantity: 1,
    totalPaise: 9900,
    status: 'SCHEDULED',
    orderId: 5004,
    pickupToken: 'DEMO_QR_TOKEN_BS_1004',
    orderCutoffAt: new Date(now + 1500 * min).toISOString(),
    canModify: true,
  },
  // Historical month entries for realistic Monthly Bill preview
  {
    id: 9010,
    slotDate: daysAgo(1),
    collectionWindowId: 2,
    windowName: 'Lunch Break',
    slotInstanceId: 101,
    restaurantId: 1,
    restaurantName: 'FreshBowls Express',
    breakMenuItemId: 1,
    mealName: 'Veg Rice Bowl',
    unitPricePaise: 9900,
    quantity: 1,
    totalPaise: 9900,
    status: 'COLLECTED',
    canModify: false,
  },
  {
    id: 9011,
    slotDate: daysAgo(1),
    collectionWindowId: 4,
    windowName: 'Dinner Mess Window',
    slotInstanceId: 103,
    restaurantId: 2,
    restaurantName: 'CampusBites Kitchen',
    breakMenuItemId: 5,
    mealName: 'Chole Kulche Meal',
    unitPricePaise: 9500,
    quantity: 1,
    totalPaise: 0,
    status: 'SKIPPED',
    canModify: false,
  },
  {
    id: 9012,
    slotDate: daysAgo(2),
    collectionWindowId: 2,
    windowName: 'Lunch Break',
    slotInstanceId: 102,
    restaurantId: 2,
    restaurantName: 'CampusBites Kitchen',
    breakMenuItemId: 4,
    mealName: 'Masala Dosa Box',
    unitPricePaise: 8900,
    quantity: 1,
    totalPaise: 8900,
    status: 'SWAPPED',
    canModify: false,
  },
];

let demoBillStatus = { status: 'OPEN', paidAt: null, paymentReference: null };

let demoOrders = [
  {
    id: 5001,
    orderRef: 'BS-DEMO-1001',
    slotInstanceId: 101,
    restaurantId: 1,
    pickupPointId: 1,
    totalAmountPaise: 21800,
    status: 'READY_FOR_COLLECTION',
    pickupToken: 'DEMO_QR_TOKEN_BS_1001',
    createdAt: new Date(now - 35 * min).toISOString(),
    items: [
      { id: 1, breakMenuItemId: 1, itemNameSnapshot: 'Veg Rice Bowl', unitPricePaise: 9900, quantity: 1 },
      { id: 2, breakMenuItemId: 2, itemNameSnapshot: 'Paneer Tikka Wrap', unitPricePaise: 11900, quantity: 1 },
    ],
  },
  {
    id: 5002,
    orderRef: 'BS-PLAN-1002',
    slotInstanceId: 101,
    restaurantId: 1,
    pickupPointId: 1,
    totalAmountPaise: 9900,
    status: 'CONFIRMED',
    billingMode: 'MONTHLY_TIEUP',
    pickupToken: 'DEMO_QR_TOKEN_BS_1002',
    createdAt: new Date(now - 15 * min).toISOString(),
    items: [
      { id: 3, breakMenuItemId: 1, itemNameSnapshot: 'Veg Rice Bowl', unitPricePaise: 9900, quantity: 1 },
    ],
  },
];

const ok = (data) => Promise.resolve({ success: true, data });

export const mockApi = {
  getSlots: () => ok([...demoSlots]),
  getRestaurantMenu: (restaurantId) => ok([...(demoMenus[Number(restaurantId)] || demoMenus[1])]),
  placeOrder: ({ slotInstanceId, items }) => {
    const slot = demoSlots.find((s) => s.id === Number(slotInstanceId)) || demoSlots[0];
    const menu = demoMenus[slot.restaurantId] || demoMenus[1];
    const orderItems = items.map((i, idx) => {
      const m = menu.find((x) => x.id === i.menuItemId) || menu[0];
      return {
        id: Date.now() + idx,
        breakMenuItemId: m.id,
        itemNameSnapshot: m.name,
        unitPricePaise: m.pricePaise,
        quantity: i.quantity,
      };
    });
    const totalAmountPaise = orderItems.reduce((s, i) => s + i.unitPricePaise * i.quantity, 0);
    const order = {
      id: Date.now(),
      orderRef: `BS-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      slotInstanceId: slot.id,
      restaurantId: slot.restaurantId,
      pickupPointId: slot.pickupPointId,
      totalAmountPaise,
      status: 'PENDING_PAYMENT',
      pickupToken: `DEMO_QR_${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: orderItems,
    };
    demoOrders = [order, ...demoOrders];
    return ok({
      order,
      paymentSession: { gateway: 'SIMULATOR', gatewayOrderId: `demo_gw_${order.id}`, amountPaise: totalAmountPaise },
    });
  },
  completeSimulatorPayment: ({ gatewayOrderId, success }) => {
    const id = Number(gatewayOrderId.replace('demo_gw_', ''));
    demoOrders = demoOrders.map((o) =>
      o.id === id ? { ...o, status: success ? 'CONFIRMED' : 'PAYMENT_FAILED' } : o
    );
    return ok(success ? 'CAPTURED' : 'FAILED');
  },
  getOrders: () => ok([...demoOrders]),
  getOrderDetail: (orderId) => {
    const order = demoOrders.find((o) => o.id === Number(orderId)) || demoOrders[0];
    const slot = demoSlots.find((s) => s.id === order.slotInstanceId) || demoSlots[0];
    return ok({
      order,
      restaurantName: slot.restaurantName,
      pickupPointName: slot.pickupPointName,
      pickupPointLocation: slot.pickupPointLocation,
      windowStartAt: slot.windowStartAt,
      windowEndAt: slot.windowEndAt,
      orderCutoffAt: slot.orderCutoffAt,
      pickupToken: ['CONFIRMED', 'PREPARING', 'READY_FOR_DISPATCH', 'DISPATCHED', 'READY_FOR_COLLECTION'].includes(order.status)
        ? order.pickupToken
        : null,
      history: [{ id: 1, toStatus: order.status, note: 'Demo state', changedAt: order.createdAt }],
    });
  },
  cancelOrder: (orderId) => {
    demoOrders = demoOrders.map((o) => (o.id === Number(orderId) ? { ...o, status: 'REFUNDED' } : o));
    return ok(demoOrders.find((o) => o.id === Number(orderId)));
  },

  // Meal Plan Tie-Up & Monthly Billing
  getTemplates: () => ok([...demoTemplates]),
  saveTemplate: ({ slotInstanceId, menuItemId, quantity }) => {
    const slot = demoSlots.find((s) => s.id === Number(slotInstanceId)) || demoSlots[0];
    const item = (demoMenus[slot.restaurantId] || demoMenus[1]).find((m) => m.id === Number(menuItemId)) || demoMenus[1][0];
    const existing = demoTemplates.find((t) => t.collectionWindowId === slot.collectionWindowId);
    const updated = {
      id: existing ? existing.id : Date.now(),
      collectionWindowId: slot.collectionWindowId,
      windowName: slot.windowName,
      startTime: '12:45',
      endTime: '13:15',
      cutoffMinutes: 120,
      restaurantId: slot.restaurantId,
      restaurantName: slot.restaurantName,
      pickupPointId: slot.pickupPointId,
      breakMenuItemId: item.id,
      mealName: item.name,
      unitPricePaise: item.pricePaise,
      quantity,
      active: true,
    };
    demoTemplates = existing
      ? demoTemplates.map((t) => (t.id === existing.id ? updated : t))
      : [...demoTemplates, updated];
    return ok(updated);
  },
  toggleTemplate: (templateId, active) => {
    demoTemplates = demoTemplates.map((t) => (t.id === Number(templateId) ? { ...t, active } : t));
    return ok('UPDATED');
  },
  getDailySchedule: (date) => ok(demoDailyEntries.filter((e) => e.slotDate === (date || todayStr))),
  skipDailyMeal: (entryId) => {
    demoDailyEntries = demoDailyEntries.map((e) =>
      e.id === Number(entryId) ? { ...e, status: 'SKIPPED', totalPaise: 0, pickupToken: null } : e
    );
    return ok(demoDailyEntries.find((e) => e.id === Number(entryId)));
  },
  swapDailyMeal: (entryId, { slotInstanceId, menuItemId, quantity }) => {
    const slot = demoSlots.find((s) => s.id === Number(slotInstanceId)) || demoSlots[0];
    const item = (demoMenus[slot.restaurantId] || demoMenus[1]).find((m) => m.id === Number(menuItemId)) || demoMenus[1][0];
    demoDailyEntries = demoDailyEntries.map((e) =>
      e.id === Number(entryId)
        ? {
            ...e,
            slotInstanceId: slot.id,
            restaurantId: slot.restaurantId,
            restaurantName: slot.restaurantName,
            breakMenuItemId: item.id,
            mealName: item.name,
            unitPricePaise: item.pricePaise,
            quantity,
            totalPaise: item.pricePaise * quantity,
            status: 'SWAPPED',
            pickupToken: `DEMO_QR_SWAPPED_${e.id}`,
          }
        : e
    );
    return ok(demoDailyEntries.find((e) => e.id === Number(entryId)));
  },
  getMonthlyBill: (month) => {
    const targetMonth = month || currentMonth;
    const entries = demoDailyEntries.filter((e) => e.slotDate.startsWith(targetMonth));
    let mealsEatenCount = 0;
    let mealsSkippedCount = 0;
    let totalAmountPaise = 0;
    let savedAmountPaise = 0;
    entries.forEach((e) => {
      const line = e.unitPricePaise * e.quantity;
      if (e.status === 'SKIPPED') {
        mealsSkippedCount++;
        savedAmountPaise += line;
      } else {
        mealsEatenCount++;
        totalAmountPaise += line;
      }
    });
    return ok({
      billingMonth: targetMonth,
      status: demoBillStatus.status,
      mealsEatenCount,
      mealsSkippedCount,
      totalAmountPaise,
      savedAmountPaise,
      paidAt: demoBillStatus.paidAt,
      paymentReference: demoBillStatus.paymentReference,
      entries: entries.map((e) => ({
        ...e,
        mealNameSnapshot: e.mealName,
        restaurantNameSnapshot: e.restaurantName,
      })),
    });
  },
  settleMonthlyBill: (month) => {
    demoBillStatus = {
      status: 'PAID',
      paidAt: new Date().toISOString(),
      paymentReference: 'SIM_BILL_DEC2026_OK',
    };
    return mockApi.getMonthlyBill(month);
  },

  // Restaurant / Pickup / Admin
  getOwnMenu: () => ok([...demoMenus[1]]),
  createMenuItem: (item) => {
    const created = { id: Date.now(), restaurantId: 1, veg: item.isVeg, available: true, ...item };
    demoMenus[1].push(created);
    return ok(created);
  },
  updateMenuItem: (id, item) => {
    demoMenus[1] = demoMenus[1].map((m) => (m.id === Number(id) ? { ...m, ...item, veg: item.isVeg, available: item.isAvailable } : m));
    return ok(demoMenus[1].find((m) => m.id === Number(id)));
  },
  getPrepSummary: (slotId) => {
    const orders = demoOrders.filter((o) => o.slotInstanceId === Number(slotId) || Number(slotId) === 101);
    const map = {};
    orders
      .filter((o) => ['CONFIRMED', 'PREPARING', 'READY_FOR_DISPATCH'].includes(o.status))
      .forEach((o) =>
        o.items.forEach((i) => {
          map[i.breakMenuItemId] = map[i.breakMenuItemId] || { menuItemId: i.breakMenuItemId, mealName: i.itemNameSnapshot, confirmedQuantity: 0 };
          map[i.breakMenuItemId].confirmedQuantity += i.quantity;
        })
      );
    return ok({ summary: Object.values(map), orders });
  },
  updateOrderStatus: (orderId, { status }) => {
    demoOrders = demoOrders.map((o) => (o.id === Number(orderId) ? { ...o, status } : o));
    return ok(demoOrders.find((o) => o.id === Number(orderId)));
  },
  bulkUpdateSlotStatus: (_slotId, { status }) => {
    demoOrders = demoOrders.map((o) => ({ ...o, status }));
    return ok(demoOrders.length);
  },
  markArrived: (orderId) => {
    demoOrders = demoOrders.map((o) => (o.id === Number(orderId) ? { ...o, status: 'READY_FOR_COLLECTION' } : o));
    return ok(demoOrders.find((o) => o.id === Number(orderId)));
  },
  verifyQr: (pickupToken) => {
    const order = demoOrders.find((o) => o.pickupToken === pickupToken);
    if (!order) return Promise.reject({ message: 'Invalid QR pickup pass.' });
    if (order.status === 'COLLECTED') return Promise.reject({ message: 'This QR pass was already collected!' });
    demoOrders = demoOrders.map((o) => (o.id === order.id ? { ...o, status: 'COLLECTED' } : o));
    return ok({ orderId: order.id, orderRef: order.orderRef, items: order.items, collectedAt: new Date().toISOString() });
  },
  getCampusOverview: () =>
    ok({
      campus: { id: 1, name: 'IIT Bombay', code: 'IITB', city: 'Mumbai', allowedEmailDomains: 'iitb.ac.in' },
      pickupPoints: [{ id: 1, name: 'Main Gate BreakSure Counter', locationDetails: 'Booth #2', maxConcurrentOrders: 60 }],
      collectionWindows: [
        { id: 1, name: 'Morning Break', startTime: '10:30', endTime: '10:50', defaultCutoffMinutes: 90 },
        { id: 2, name: 'Lunch Break', startTime: '12:45', endTime: '13:15', defaultCutoffMinutes: 120 },
        { id: 4, name: 'Dinner Mess Window', startTime: '19:45', endTime: '20:30', defaultCutoffMinutes: 120 },
      ],
    }),
  listCampuses: () => ok([{ id: 1, name: 'IIT Bombay', code: 'IITB', city: 'Mumbai', allowedEmailDomains: 'iitb.ac.in' }]),
  listRestaurants: () =>
    ok([
      { id: 1, name: 'FreshBowls Express', address: 'Powai Plaza, Shop 12', approvalStatus: 'APPROVED' },
      { id: 2, name: 'CampusBites Kitchen', address: 'Market Gate Road', approvalStatus: 'APPROVED' },
    ]),
  getPilotMetrics: () =>
    ok({
      totalOrders: 42,
      collectedOrders: 39,
      collectionRatePercent: 92.9,
      activeOrders: 2,
      missedCollections: 1,
      refundedOrCancelled: 2,
      tieUpOrdersCount: 28,
      monthlyTieUpRevenuePaise: 274400,
    }),
  getTieUpStats: () => ok({ activeSubscribersCount: 18 }),
  getKitchenPayouts: () =>
    ok([
      { restaurantId: 1, restaurantName: 'FreshBowls Express', mealsServed: 18, mealsSkipped: 3, totalPayablePaise: 178200 },
      { restaurantId: 2, restaurantName: 'CampusBites Kitchen', mealsServed: 10, mealsSkipped: 2, totalPayablePaise: 96200 },
    ]),
};
