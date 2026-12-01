// Sessions live in memory, keyed by the `sid` cookie.
// A signed-in shopper's session has a `customer`; a guest's session has `customer: null`.
const crypto = require('node:crypto');

const sessions = new Map();

function start(customer) {
  const sid = crypto.randomUUID();
  sessions.set(sid, { customer, cart: [] });
  return sid;
}

function find(req) {
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/(?:^|;\s*)sid=([^;]+)/);
  return match ? sessions.get(match[1]) : undefined;
}

module.exports = { start, find };
