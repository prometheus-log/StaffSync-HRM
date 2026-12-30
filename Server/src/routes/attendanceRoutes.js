const express = require("express");
const router = express.Router();

const {
    checkIn,
    getMyAttendanceHistory,
    getOrganizationAttendance
} = require("../controllers/attendanceController");

const { verify_token } = require("../middleware/authMiddleware");
const { checkRoles } = require("../middleware/roleMiddleware");

router.get(
    "/today",
    verify_token,
    checkRoles("HIRING_MANAGER"),
    getOrganizationAttendance
);

router.get(
    "/history",
    verify_token,
    checkRoles("EMPLOYEE"),
    getMyAttendanceHistory
);

router.post(
    "/check-in",
    verify_token,
    checkRoles("EMPLOYEE"),
    checkIn
);

module.exports = router;