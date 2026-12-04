// Order confirmation emails. Guests are not emailed: we have no address for them.
function confirmation(order, customer) {
  if (!customer) return null;
  return { to: customer.email, subject: `Order ${order.id} confirmed`, items: order.items.length };
}

module.exports = { confirmation };
