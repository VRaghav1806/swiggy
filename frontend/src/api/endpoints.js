import axiosClient from './axiosClient';
import { mockApi } from './mockDemoData';

const isDemo = () => localStorage.getItem('breaksure_demo_mode') === 'true';

export const authApi = {
  login: (data) => axiosClient.post('/auth/login', data),
  registerStudent: (data) => axiosClient.post('/auth/register/student', data),
  me: () => axiosClient.get('/auth/me'),
  publicCampuses: () => axiosClient.get('/campuses/public'),
};

export const studentApi = {
  getSlots: (date) => (isDemo() ? mockApi.getSlots() : axiosClient.get('/student/slots', { params: { date } })),
  getRestaurantMenu: (restaurantId) =>
    isDemo() ? mockApi.getRestaurantMenu(restaurantId) : axiosClient.get(`/student/restaurants/${restaurantId}/menu`),
  placeOrder: (data) => (isDemo() ? mockApi.placeOrder(data) : axiosClient.post('/student/orders', data)),
  completeSimulatorPayment: (data) =>
    isDemo() ? mockApi.completeSimulatorPayment(data) : axiosClient.post('/payments/simulator/complete', data),
  getOrders: () => (isDemo() ? mockApi.getOrders() : axiosClient.get('/student/orders')),
  getOrderDetail: (orderId) => (isDemo() ? mockApi.getOrderDetail(orderId) : axiosClient.get(`/student/orders/${orderId}`)),
  cancelOrder: (orderId) => (isDemo() ? mockApi.cancelOrder(orderId) : axiosClient.post(`/student/orders/${orderId}/cancel`)),
};

export const mealPlanApi = {
  getTemplates: () => (isDemo() ? mockApi.getTemplates() : axiosClient.get('/student/meal-plan/templates')),
  saveTemplate: (data) => (isDemo() ? mockApi.saveTemplate(data) : axiosClient.post('/student/meal-plan/templates', data)),
  toggleTemplate: (templateId, active) =>
    isDemo()
      ? mockApi.toggleTemplate(templateId, active)
      : axiosClient.patch(`/student/meal-plan/templates/${templateId}`, null, { params: { active } }),
  getDailySchedule: (date) =>
    isDemo() ? mockApi.getDailySchedule(date) : axiosClient.get('/student/meal-plan/daily', { params: { date } }),
  skipMeal: (entryId) =>
    isDemo() ? mockApi.skipDailyMeal(entryId) : axiosClient.post(`/student/meal-plan/daily/${entryId}/skip`),
  swapMeal: (entryId, data) =>
    isDemo() ? mockApi.swapDailyMeal(entryId, data) : axiosClient.post(`/student/meal-plan/daily/${entryId}/swap`, data),
  getMonthlyBill: (month) =>
    isDemo() ? mockApi.getMonthlyBill(month) : axiosClient.get('/student/meal-plan/monthly-bill', { params: { month } }),
  settleMonthlyBill: (month) =>
    isDemo()
      ? mockApi.settleMonthlyBill(month)
      : axiosClient.post('/student/meal-plan/monthly-bill/settle', null, { params: { month } }),
};

export const restaurantApi = {
  getMenu: () => (isDemo() ? mockApi.getOwnMenu() : axiosClient.get('/restaurant/menu')),
  getTieUpStats: () => (isDemo() ? mockApi.getTieUpStats() : axiosClient.get('/restaurant/tieup-stats')),
  createMenuItem: (data) => (isDemo() ? mockApi.createMenuItem(data) : axiosClient.post('/restaurant/menu', data)),
  updateMenuItem: (id, data) => (isDemo() ? mockApi.updateMenuItem(id, data) : axiosClient.put(`/restaurant/menu/${id}`, data)),
  getSlots: (date) => (isDemo() ? mockApi.getSlots() : axiosClient.get('/restaurant/slots', { params: { date } })),
  updateSlotCapacity: (slotId, data) =>
    isDemo() ? Promise.resolve({ data: {} }) : axiosClient.patch(`/restaurant/slots/${slotId}/capacity`, data),
  getPrepSummary: (slotId) => (isDemo() ? mockApi.getPrepSummary(slotId) : axiosClient.get(`/restaurant/slots/${slotId}/prep-summary`)),
  updateOrderStatus: (orderId, data) =>
    isDemo() ? mockApi.updateOrderStatus(orderId, data) : axiosClient.patch(`/restaurant/orders/${orderId}/status`, data),
  bulkUpdateSlotStatus: (slotId, data) =>
    isDemo() ? mockApi.bulkUpdateSlotStatus(slotId, data) : axiosClient.post(`/restaurant/slots/${slotId}/bulk-status`, data),
};

export const pickupApi = {
  getOrders: () => (isDemo() ? mockApi.getOrders() : axiosClient.get('/pickup/orders')),
  markArrived: (orderId) => (isDemo() ? mockApi.markArrived(orderId) : axiosClient.post(`/pickup/orders/${orderId}/arrive`)),
  verifyQr: (pickupToken) => (isDemo() ? mockApi.verifyQr(pickupToken) : axiosClient.post('/pickup/verify-qr', { pickupToken })),
};

export const campusAdminApi = {
  getOverview: () => (isDemo() ? mockApi.getCampusOverview() : axiosClient.get('/campus-admin/overview')),
  updateConfig: (data) => axiosClient.put('/campus-admin/config', data),
  createPickupPoint: (data) => axiosClient.post('/campus-admin/pickup-points', data),
  createWindow: (data) => axiosClient.post('/campus-admin/windows', data),
  createPickupStaff: (data) => axiosClient.post('/campus-admin/pickup-staff', data),
};

export const swiggyAdminApi = {
  listCampuses: () => (isDemo() ? mockApi.listCampuses() : axiosClient.get('/admin/campuses')),
  createCampus: (data) => axiosClient.post('/admin/campuses', data),
  listRestaurants: () => (isDemo() ? mockApi.listRestaurants() : axiosClient.get('/admin/restaurants')),
  approveRestaurant: (id, approvalStatus) => axiosClient.patch(`/admin/restaurants/${id}/approve`, { approvalStatus }),
  linkRestaurant: (data) => axiosClient.post('/admin/restaurant-links', data),
  generateSlots: (date) => (isDemo() ? Promise.resolve({ data: 6 }) : axiosClient.post('/admin/slots/generate', null, { params: { date } })),
  listOrders: () => (isDemo() ? mockApi.getOrders() : axiosClient.get('/admin/orders')),
  serviceRecovery: (orderId, reason) =>
    isDemo() ? mockApi.cancelOrder(orderId) : axiosClient.post(`/admin/orders/${orderId}/service-recovery`, { reason }),
  getPilotMetrics: () => (isDemo() ? mockApi.getPilotMetrics() : axiosClient.get('/admin/reports/pilot-metrics')),
  getKitchenPayouts: (month) =>
    isDemo() ? mockApi.getKitchenPayouts() : axiosClient.get('/admin/reports/kitchen-payouts', { params: { month } }),
};
