const express = require("express");
const router = express.Router();

const { verify_token } = require("../middleware/authMiddleware");
const { checkRoles } = require("../middleware/roleMiddleware");

const {
    getOrgSettings,
    updateWeeklyOffDays
} = require("../controllers/organizationSettingsController");

// Get weekly off settings
router.get(
    "/",
    verify_token,
    checkRoles("HIRING_MANAGER"),
    getOrgSettings
);

// Update weekly off settings
router.put(
    "/weekly-off",
    verify_token,
    checkRoles("HIRING_MANAGER"),
    updateWeeklyOffDays
);

module.exports = router