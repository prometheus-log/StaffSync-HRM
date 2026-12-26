const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const app = express();

app.use(cors());
app.use(express.json());

//Health Endpoint 
app.use("/api/health" , healthRoutes)

//Post Endpoints for login 
app.use("/api/auth",authRoutes);

module.exports = app ;