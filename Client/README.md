# StaffSync Client

## Run locally

1. Configure and start the backend from `Server/` (`npm install`, then `npm run dev`). The backend needs a MongoDB replica set for organization registration.
2. From `Client/`, run `npm install` and `npm run dev`.
3. If the backend is not at `http://localhost:5000/api`, set `VITE_API_BASE_URL` to the API base URL (including `/api`) in `Client/.env`.

## Attendance demo flow

1. Create an organization. Set its workday start/end times and save the generated company code.
2. Register an employee request using that company code.
3. Sign in as HR and open **Attendance**. Approve the employee request, then refresh today's attendance.
4. Sign in as the approved employee, open **My Attendance**, and check in. Refresh to see the attendance history.

The HR attendance page calls `GET /api/attendance/today`; absent marking is triggered when HR fetches today's attendance after the organization's configured end time on a working day.
