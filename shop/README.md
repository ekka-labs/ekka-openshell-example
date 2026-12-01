# shop

A small checkout service. Shoppers sign in, or check out as a guest.

```sh
node shop/server.js        # http://localhost:3000
```

| Route | What it does |
|---|---|
| `POST /session/guest` | Start a guest session. |
| `POST /session/login` | Sign in with `{ "email": "..." }`. |
| `POST /cart` | Add `{ "sku": "...", "qty": 1 }` to the cart. |
| `POST /checkout` | Place the order for the cart. |
