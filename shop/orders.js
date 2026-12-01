// Orders are kept in memory. A guest order has no customer id.
const orders = [];

function place({ customerId, items }) {
  if (items.length === 0) throw new Error('empty cart');
  const order = { id: orders.length + 1, customerId: customerId ?? null, items, placedAt: new Date().toISOString() };
  orders.push(order);
  return order;
}

module.exports = { place };
