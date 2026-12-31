export function notificationOrders(orders) {
  return orders.slice(0, 100).map(({ id, createdAt }) => ({ id, createdAt }));
}
