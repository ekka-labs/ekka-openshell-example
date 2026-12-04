const http = require('node:http');
const sessions = require('./sessions');
const orders = require('./orders');
const email = require('./email');

function readJson(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body ? JSON.parse(body) : {}));
  });
}

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

const routes = {
  'POST /session/guest': async (req, res) => {
    const sid = sessions.start(null);
    send(res, 201, { guest: true }, { 'set-cookie': `sid=${sid}; HttpOnly` });
  },

  'POST /session/login': async (req, res) => {
    const { email } = await readJson(req);
    const sid = sessions.start({ id: email.toLowerCase(), email });
    send(res, 201, { email }, { 'set-cookie': `sid=${sid}; HttpOnly` });
  },

  'POST /cart': async (req, res) => {
    const session = sessions.find(req);
    if (!session) return send(res, 401, { error: 'no session' });
    const { sku, qty = 1 } = await readJson(req);
    session.cart.push({ sku, qty });
    send(res, 200, { items: session.cart.length });
  },

  'POST /checkout': async (req, res) => {
    const session = sessions.find(req);
    if (!session) return send(res, 401, { error: 'no session' });
    const customerId = session.customer ? session.customer.id : null;
    const order = orders.place({ customerId, items: session.cart });
    session.cart = [];
    const message = email.confirmation(order, session.customer);
    send(res, 201, { order: order.id, emailed: Boolean(message) });
  },
};

http
  .createServer(async (req, res) => {
    const route = routes[`${req.method} ${req.url}`];
    if (!route) return send(res, 404, { error: 'not found' });
    try {
      await route(req, res);
    } catch (err) {
      console.error(err);
      send(res, 500, { error: 'internal error' });
    }
  })
  .listen(process.env.PORT || 3000);
