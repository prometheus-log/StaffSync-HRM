const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const employeeRequestsRoutes = require("./routes/employeeRequestRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

const organizationSettingsRoutes = require("./routes/organizationSettingsRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");

const app = express();

app.use(cors());
app.use(express.json());

//Health Endpoint 
app.use("/api/health" , healthRoutes)

//Post Endpoints for login 
app.use("/api/auth",authRoutes);

app.use("/api/employee-requests" , employeeRequestsRoutes);

app.use("/api/employees" , employeeRoutes);

app.use("/api/organization-settings" , organizationSettingsRoutes);

app.use("/api/attendance", attendanceRoutes);



module.exports = app ;