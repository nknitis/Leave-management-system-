# Mini Leave Management System (ESM)

A minimal **Leave Management System** built with **Node.js (Express)** and **MongoDB**, using **ES Modules** (`import`/`export`).

## ✨ Features
- Add employees (name, email, department, joiningDate, initial balance)
- Apply / Approve / Reject leave
- Track leave balance per employee
- Prevent:
  - Applying before joining date
  - Invalid ranges (end < start)
  - Overlapping requests (pending/approved)
  - Requesting more days than available balance
  - Applying for past dates (configurable)

## 🧱 Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- ES Modules
- CORS + dotenv

## ⚙️ Setup
```bash
git clone <your-fork-url>
cd leave-management-esm
cp .env.example .env
# edit .env with your Mongo connection string
npm install
npm run dev
```
Default server runs on http://localhost:5000

### .env
```
MONGO_URI=mongodb://localhost:27017/leave_mgmt
PORT=5000
DEFAULT_LEAVE_BALANCE=20
ALLOW_PAST_DATES=false
```

## 🧪 API Endpoints

### Health
```
GET /
```
Response:
```json
{ "ok": true, "message": "Leave Management API is running" }
```

### Employees
**Add employee**
```
POST /api/employees
Content-Type: application/json

{
  "name": "Ava Singh",
  "email": "ava@example.com",
  "department": "Engineering",
  "joiningDate": "2025-01-10",
  "leaveBalance": 20
}
```
**List employees**
```
GET /api/employees
```
**Get employee by id**
```
GET /api/employees/:id
```

### Leaves
**Apply leave**
```
POST /api/leaves/apply
Content-Type: application/json

{
  "employeeId": "<EMP_ID>",
  "startDate": "2025-08-20",
  "endDate": "2025-08-22",
  "reason": "Family event"
}
```
**Approve leave**
```
POST /api/leaves/:id/approve
```
**Reject leave**
```
POST /api/leaves/:id/reject
```
**Get balance**
```
GET /api/leaves/balance/:employeeId
```
**List leaves**
```
GET /api/leaves?employeeId=<EMP_ID>
```

## Assumptions
- Leave duration counts **calendar days (inclusive)**.
- Overlap is checked against **pending** and **approved** requests.
- Balance is deducted **on approval** (not on application).
- Past applications are blocked unless `ALLOW_PAST_DATES=true` in `.env`.

##  Edge Cases Handled
- Employee not found (404)
- Invalid ObjectId auto-handled by Mongoose findById (returns null → 404)
- Invalid date range (400)
- Applying before joining date (400)
- Overlapping requests (409)
- Insufficient balance (400)
- Non-pending approve/reject (400)

## High Level Design
```mermaid
flowchart LR
  subgraph Client
    HR[HR/Admin (Postman/UI)]
  end
  subgraph Server[Express API]
    E[Employees Controller]
    L[Leaves Controller]
  end
  DB[(MongoDB)]

  HR -->|HTTP REST| Server
  Server --> E
  Server --> L
  E --> DB
  L --> DB
```

## Scaling 50 → 500 Employees
- **Indexes**: email unique index; leave (employeeId, startDate, endDate, status)
- **Pagination**: add `limit`/`page` for lists
- **Connection pooling** in MongoDB (default)
- **Stateless API** behind a load balancer; horizontal scaling
- **Caching** (Redis) for frequent reads like balances (optional)
- **Validation** layer (celebrate/joi/zod) to harden inputs (optional)

##  Deployment (Render)
1. Push to GitHub
2. Create a **Web Service** on Render
3. Build command: `npm install`
4. Start command: `npm start`
5. Add Environment variables from `.env`

##  Submission
Zip this folder with all source files, diagrams (README mermaid), and API examples.


