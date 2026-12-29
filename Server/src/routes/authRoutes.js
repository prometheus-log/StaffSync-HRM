const express =  require("express");
const router = express.Router();
const {verify_token} = require("../middleware/authMiddleware")

const {checkRoles} = require("../middleware/roleMiddleware")

const {registerOrganization , login , getCurrentUser } = require("../controllers/authController");

router.post("/organization" , registerOrganization);

router.post("/login" , login);

router.get("/me" , verify_token , getCurrentUser);

router.get("/hr-dashboard" ,
            verify_token ,
            checkRoles("HIRING_MANAGER") ,
            (request ,response) => {

                return response.status(200).json({
                   message:"Welcome to HR Dashboard!",
                });
            }
);


module.exports = router ;