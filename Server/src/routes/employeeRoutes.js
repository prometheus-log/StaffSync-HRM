const express = require("express");
const router = express.Router();

const { verify_token } = require("../middleware/authMiddleware");
const { checkRoles } = require("../middleware/roleMiddleware");

const { getEmployees , getEmployeeById } = require("../controllers/employeeController");

// Get all employees
router.get(
    "/",
    verify_token,
    checkRoles("HIRING_MANAGER"),
    getEmployees
);

router.get("/:employeeId" , 
    verify_token,
    checkRoles("HIRING_MANAGER"),
    getEmployeeById
);

module.exports = router;