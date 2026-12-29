const express = require("express");

const router = express.Router();

const {verify_token} = require("../middleware/authMiddleware");
const {checkRoles} = require("../middleware/roleMiddleware");

const { 
        registerEmployee , 
        getPendingRequests , 
        approveEmployeeRequest ,
        rejectEmployeeRequest
    } = require("../controllers/employeeRequestController");

router.post("/employee-registration" , registerEmployee);

router.get("/" ,verify_token , checkRoles("HIRING_MANAGER") , getPendingRequests);

//Approve Employee Request : 
router.patch(
    "/:requestId/approve" , 
    verify_token , 
    checkRoles("HIRING_MANAGER") ,
    approveEmployeeRequest ,
);

//Reject Employee Request ,
router.patch(
    "/:requestId/approve" , 
    verify_token , 
    checkRoles("HIRING_MANAGER") ,
    rejectEmployeeRequest ,
);

module.exports = router ;