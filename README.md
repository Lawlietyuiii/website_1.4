# StockRoom – Inventory System (MERN)

A small-business inventory web app built on the MERN stack
(MongoDB, Express, React + Vite, Node.js). It keeps the original StockRoom UI design and adds a working
REST API and database.

## Features (CRUD)
| Module | Create | Read | Update | Delete |
|---|---|---|---|---|
| Inventory items | ✔ | ✔ (search, category filter, stock status) | ✔ | ✔ |
| Suppliers | ✔ | ✔ (search, item count) | ✔ | ✔ |
| Stock movements (in / out / adjust) | ✔ (updates item quantity) | ✔ (filter by type) | – | – |
| Settings (store, manager, categories) | – | ✔ | ✔ | – |
| Dashboard & Reports | – | ✔ (summary, value by category, reorder list, CSV export) | – | – |

## Project structure
```
client/    React + Vite front end (pages, components, API helper)
server/    Express API (models, controllers, routes, seed script)
database/  MongoDB setup: docker-compose, sample data, import scripts, data model diagram
```

## Requirements
Node.js 18+ and MongoDB running locally (or a MongoDB Atlas URI).

## Setup
```bash
# 1. install everything
npm run install:all

# 2. configure the server (defaults already work for local MongoDB)
#    server/.env  ->  MONGO_URI=mongodb://127.0.0.1:27017/stockroom

# 3. (optional) load sample data
npm run seed

# 4. run API (http://localhost:5000) and client (http://localhost:5173) together
npm run dev
```
Or run them separately: `npm run dev --prefix server` and `npm run dev --prefix client`.

## Database
MongoDB database `stockroom` with 4 collections (`suppliers`, `items`, `stockmovements`, `settings`).
See [`database/README.md`](database/README.md) for the data model, Compass / Docker / Atlas setup and sample-data import.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | `/api/items` | list (`?search=&category=`) / create |
| GET/PUT/DELETE | `/api/items/:id` | read / update / delete |
| GET/POST | `/api/suppliers` | list / create |
| PUT/DELETE | `/api/suppliers/:id` | update / delete |
| GET/POST | `/api/movements` | history (`?type=in|out|adjust`) / record movement |
| GET/PUT | `/api/settings` | read / update settings |
| GET | `/api/reports/summary` | dashboard + report totals |
