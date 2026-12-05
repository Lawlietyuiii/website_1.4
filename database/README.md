# StockRoom – Database

Database engine: **MongoDB** (accessed from Node.js through **Mongoose**).
Database name: `stockroom`  ·  Connection string: `mongodb://127.0.0.1:27017/stockroom`

```
database/
  docker-compose.yml   MongoDB 7 + mongo-express dashboard (optional, needs Docker)
  data/                ready-to-import sample data (MongoDB Extended JSON)
  import.sh / import.ps1   load data/ with mongoimport (macOS-Linux / Windows)
  data-model.dot / .png    data model (ER diagram) of the 4 inventory collections
```

## Collections (data model)
![data model](data-model.png)

| Collection | Mongoose model | Purpose | Relationships |
|---|---|---|---|
| `suppliers` | `server/models/Supplier.js` | companies that supply items | 1 supplier → many items |
| `items` | `server/models/Item.js` | inventory items (SKU, qty, price) | `supplier` → `suppliers._id` |
| `stockmovements` | `server/models/StockMovement.js` | history of stock in / out / adjust | `item` → `items._id` |
| `settings` | `server/models/Setting.js` | store name, manager, categories (single doc, `key: "main"`) | none |
| `users` | `server/models/User.js` | login accounts (name, unique email, bcrypt `passwordHash`); created automatically on first sign-up | none |

The `users` collection is not part of the sample data and is not in the diagram below, which still shows the 4 inventory collections.
Validation lives in the models (required fields, `min: 0`, unique `sku` / supplier `name` / user `email`, `type` enum).
Every collection has automatic `createdAt` / `updatedAt` timestamps.

## Ways to get a database running

**A. MongoDB Community Server + Compass (what the activity expects)**
1. Install MongoDB Community Server and MongoDB Compass.
2. In Compass connect to `mongodb://127.0.0.1:27017`.
3. Load data with `npm run seed` (from the project root) **or** import `data/*.json`
   (Compass → database `stockroom` → collection → *Add Data → Import JSON file*), or run `database/import.ps1` / `import.sh`.

**B. Docker (database + web dashboard)**
```bash
npm run db:up            # MongoDB on :27017, dashboard on http://localhost:8081  (admin / stockroom)
docker exec stockroom-mongo sh -c 'for c in suppliers items stockmovements settings; do mongoimport --db stockroom --collection $c --drop --jsonArray --file /seed-data/$c.json; done'
npm run db:down
```

**C. MongoDB Atlas (cloud)** – create a free cluster, copy its connection string into `server/.env` as `MONGO_URI`.

Then start the app with `npm run dev`. The API prints `MongoDB connected: <host>/stockroom` when the database is reachable.
