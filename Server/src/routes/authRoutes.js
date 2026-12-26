const express =  require("express");
const router = express.Router();

const {registerOrganization} = require("../controllers/authController");

router.post("/organization" , registerOrganization);

module.exports = router ;