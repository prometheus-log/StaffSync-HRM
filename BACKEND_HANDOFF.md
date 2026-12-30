# StaffSync HRM Backend — AI Handoff

This document contains the current backend source and package manifest from `Server/` for code-assistant context. It reflects the working tree at the time it was generated, including local in-progress changes.

## Instructions for the receiving AI

- Treat this document as reference context; do not assume the pasted code is already merged or committed.
- Preserve existing user changes and ask before broad rewrites.
- Organization registration is `POST /api/auth/organization`. It receives `name`, `companyName`, `email`, `password`, and `workingHours` (`startTime`, `endTime`) from the frontend. Working hours are user-provided form values, not fixed server defaults.
- Login is `POST /api/auth/login` with `email` and `password`.
- Never request, print, or commit the sender's `.env`, MongoDB URI, JWT secret, or other credentials.

## Run locally

From the `Server/` directory, install dependencies with `npm install`. Create a local `.env` file containing your own values (do not share it):

```env
PORT=5000
MONGODB_URI=<your MongoDB connection string>
JWT_SECRET=<your own random secret>
```

Start with `npm run dev` (or `npm start`). Organization registration uses MongoDB transactions, so use a MongoDB replica set such as an appropriately configured Atlas deployment.

## API route mounts

- `GET /api/health`
- `POST /api/auth/organization`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `GET /api/auth/hr-dashboard` (Bearer token, hiring-manager role)
- `/api/employee-requests` (see route source below)
- `/api/employees` (see route source below)
- `/api/organization-settings` (see route source below)
- `/api/attendance` (see route source below)

## Backend source files

The package lockfile is intentionally omitted because it is dependency metadata, not application source. `.env` is intentionally excluded so no credentials are copied into this shareable document.

### `Server/package.json`

```json
{
  "name": "server",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "bcrypt": "^6.0.0",
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.13.6",
    "nodemon": "^3.1.14"
  }
}
```

### `Server/server.js`

```js
require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");

async function startServer(){

    await connectDB();

    app.listen(process.env.PORT || 5000 , () => {
        console.log(`StaffSync Server is running on ${process.env.PORT}`);
    });

}

startServer();
```

### `Server/src/app.js`

```js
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
```

### `Server/src/config/db.js`

```js
const mongoose = require("mongoose");

async function connectDB(){

    const uri = process.env.MONGODB_URI;

    if(!uri){
        console.error("MongoDB Connection string is missing !");
        process.exit(1);
        
    }
    try{
        await mongoose.connect(uri);
        console.log("MongoDB Connected!");
    }catch(err){
        console.error("MongoDB Connection Error!",err.message);
        process.exit(1);
    }
}

module.exports = connectDB;
```

### `Server/src/controllers/attendanceController.js`

```js
const Attendance = require("../models/Attendance");
const Organization = require("../models/Organization");

const checkIn = async (req, res) => {
    try {
        const employeeId = req.user.id;
        const organizationId = req.user.organization;

        const organization = await Organization.findById(organizationId);

        if (!organization) {
            return res.status(404).json({
                message: "Organization not found"
            });
        }

        const now = new Date();

        // Today's date (midnight)
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);

        // Check existing attendance
        let attendance = await Attendance.findOne({
            employee: employeeId,
            date: today
        });

        if (attendance && attendance.status === "Leave") {
            return res.status(400).json({
                message: "You are on approved leave today"
            });
        }

        if (attendance && attendance.checkIn) {
            return res.status(400).json({
                message: "Attendance already marked"
            });
        }

        // Organization working hours
        const [startHour, startMinute] =
            organization.workingHours.startTime.split(":").map(Number);

        const [endHour, endMinute] =
            organization.workingHours.endTime.split(":").map(Number);

        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const startMinutes = startHour * 60 + startMinute;
        const endMinutes = endHour * 60 + endMinute;

        // Check whether working hours have ended
        if (currentMinutes >= endMinutes) {
            return res.status(400).json({
                message: "Working hours have ended. Check-in is closed."
            });
        }

        // Determine attendance status
        const status =
            currentMinutes > startMinutes + 30
                ? "Late"
                : "Present";

        // Create or update attendance
        if (!attendance) {
            attendance = new Attendance({
                employee: employeeId,
                organization: organizationId,
                date: today,
                status,
                checkIn: now
            });
        } else {
            attendance.status = status;
            attendance.checkIn = now;
        }

        await attendance.save();

        return res.status(200).json({
            message: "Attendance marked successfully",
            attendance
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server Error!",
            error: error.message
        });
    }
};

module.exports = { checkIn };
```

### `Server/src/controllers/authController.js`

```js

// Mongoose import kar rahe hain.
// Iska use MongoDB models, schemas aur sessions ke liye hota hai.
const mongoose = require("mongoose");

// User aur Organization models import kar rahe hain.
// Inhi models ki help se MongoDB mein documents create honge.
const User = require("../models/User");
const Organization = require("../models/Organization");
const OrganizationSettings = require("../models/OrganizationSettings");

// Bcrypt password hashing aur password verification ke liye use hota hai.
const bcrypt = require("bcrypt");

//For token generation use JWT
const JWT = require("jsonwebtoken");

// Organization registration controller
// Ye function tab execute hoga jab POST /api/auth/organization request aayegi.
const registerOrganization = async (request, response) => {

    try {

        // STEP 1: Request body se required data extract karna.
        // Frontend/Postman se name, companyName, email aur password aayenge.
        const { name, companyName, email, password, workingHours } = request.body;


        // STEP 2: Required fields validation.
        // Agar koi bhi required field missing ya empty hai,
        // toh request reject karke 400 Bad Request return karenge.
        if (
            !name ||
            !companyName ||
            !email ||
            !password ||
            !workingHours?.startTime ||
            !workingHours?.endTime
        ) {
            return response.status(400).json({
                message: "Name, company name, email, password, and working hours are required!"
            });
        }


        // STEP 3: Check whether email already exists.
        // findOne() database mein matching User document search karta hai.
        // Agar user mil gaya toh existingUser mein document milega,
        // otherwise null milega.
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return response.status(409).json({
                message: "Email already registered!"
            });
        }


        // STEP 4: Generate a company code.
        // Employees isi code ka use karke apni organization identify karenge
        // jab woh registration request submit karenge.
        // Date.now() current timestamp return karta hai.
        const companyCode = "ORG" + Date.now();


        
        // STEP 5: Password Hashing using Bcrypt

        // Password ko directly database mein store karna unsafe hai.
        // Isliye bcrypt library ka use karke password ko hash karenge.

        // bcrypt.hash(password, 10):
        // First argument = Original password
        // Second argument = Salt rounds (cost factor).
        // Salt rounds decide karte hain ki hashing process kitna computationally expensive hoga.

        // What is Salt?
        // Salt ek randomly generated value hoti hai jo bcrypt hashing ke time
        // automatically generate karta hai.

        // Example:
        // Suppose Employee A aur Employee B dono ka password "password123" hai.
        // Normal deterministic hashing mein same input ka same hash generate hota hai.
        // Lekin bcrypt random salt use karta hai, isliye dono ke hashes different honge.

        // Salt hash ke andar stored hota hai, isliye separately store karne ki zaroorat nahi.

        // Login ke time bcrypt.compare() ka use karke entered password ko
        // database mein stored hashed password ke against verify karenge.
        const hashedPass = await bcrypt.hash(password, 10);


        // STEP 6: Start MongoDB session.
        // Session transaction ke andar execute hone wale operations
        // ko ek saath group karne mein help karta hai.
        const session = await mongoose.startSession();

        try {

            // Transaction start kar rahe hain.
            // Ab session ke saath hone wale database operations
            // commit hone tak permanent nahi honge.
            session.startTransaction();


            // STEP 7: Organization document create karna.
            // new Organization() ek Mongoose document banata hai.
            // Abhi ye database mein save nahi hua hai.
            const organization = new Organization({
                name: companyName,
                companyCode,
                workingHours
            });

            // Organization ko transaction session ke andar save karna.
            await organization.save({ session });


            // STEP 8: First HR User document create karna.
            // Organization ki _id ko User ke organization field mein store karenge.
            // Isse User aur Organization ke beech reference establish hoga.
            const user = new User({
                name,
                email,
                password: hashedPass,
                role: "HIRING_MANAGER",
                organization: organization._id
            });

            // HR User ko bhi SAME transaction session mein save karna.
            await user.save({ session });

            // STEP 9: Create default organization settings
            const settings = new OrganizationSettings({
                organization: organization._id,
                weeklyOffDays: ["Sunday"]
            });

            await settings.save({ session });


            // STEP 9: Commit transaction.
            // Dono save operations successful hone ke baad
            // Organization aur User dono database mein commit honge.
            await session.commitTransaction();


            // STEP 10: Success response.
            // Status 201 = Created.
            // Password response mein return nahi karenge,
            // even though database mein hashed password stored hai.
            return response.status(201).json({
                message: "Organization Registered Successfully!",

                organization: {
                    id: organization._id,
                    name: organization.name,
                    companyCode: organization.companyCode
                },

                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });


        } catch (err) {

            // Agar transaction ke beech koi operation fail hua,
            // toh pehle check karenge ki transaction active hai ya nahi.
            // Active hone par abort karke changes rollback kar denge.
            if (session.inTransaction()) {
                await session.abortTransaction();
            }

            // Error ko outer catch block tak bhej denge.
            throw err;

        } finally {

            // Success ho ya failure, MongoDB session close karna zaroori hai.
            await session.endSession();
        }


    } catch (err) {

        // STEP 11: Error handling.
        // Unexpected server/database errors ke liye 500 response.
        return response.status(500).json({
            message: "Server Error",
            error: err.message
        });
    }
};


const login = async (request , response) => {
    try{
        const {email , password} = request.body;

        if(!email || !password){
            return response.status(400).json({
                message:"Email and password are required ",
            });
        }
        
        //Now we check ki kya  user ke credentials shi hai ya galat 
        const user = await User.findOne({email:email.trim().toLowerCase()});

        if(!user){
            return response.status(401).json({
                message:"Invalid Email or Password!",
            });
        }
        
        //Now if user is  there means we got the user and his email is right now we check the password 

        const isPassValid = await bcrypt.compare(password , user.password);

        if(!isPassValid){
            return response.status(401).json({
                message:"Invalid Email or Password!",
            });
        }

        const token = JWT.sign(
            {

                id:user._id,  //Identifies which user logged in.
                role:user.role, //Tells us whether the user is HR, Team Manager or Employee
                organization:user.organization,
            }, //First object is  known as JWT Payload .Contains information about the user that we want to associate with the token 

            process.env.JWT_SECRET,
            {
                expiresIn:"1d"
            }
        );

        return response.status(200).json({
            message:"Login Succesful!",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role,
                organization:user.organization,
            },
        });
    }catch(err){
        return response.status(500).json({
            message:"Server Error!",
            error:err.message,
        })
    }

}

const getCurrentUser = async (request , response) => {
    try{
        return response.status(200).json({
            message:"User request fetched Succesfully!",
            user:request.user,
        });

    }catch(err){
        return response.status(500).json({
            message:"Server Error!",
            error:err.message,
        });
    }
};




// Controller ko export kar rahe hain
// taaki authRoutes.js mein import karke use kar sakein.
module.exports = { registerOrganization , login , getCurrentUser };
```

### `Server/src/controllers/employeeController.js`

```js
const User = require("../models/User");

//Get all employees of an organization
const getEmployees = async (request, response) => {
    try {

        const employees = await User.find({
            organization: request.user.organization,
            role: "EMPLOYEE"
        }).select("-password");

        return response.status(200).json({
            message: "Employees fetched successfully!",
            totalEmployees: employees.length,
            employees
        });

    } catch (err) {
        return response.status(500).json({
            message: "Server Error!",
            error: err.message
        });
    }
};

const getEmployeeById = async (request, response) => {
    try {
        const { employeeId } = request.params;

        const employee = await User.findOne({
            _id: employeeId,
            organization: request.user.organization,
            role: "EMPLOYEE"
        }).select("-password");

        if (!employee) {
            return response.status(404).json({
                message: "Employee not found!"
            });
        }

        return response.status(200).json({
            message: "Employee details fetched successfully!",
            employee
        });

    } catch (err) {
        return response.status(500).json({
            message: "Server Error!",
            error: err.message
        });
    }
};

module.exports = { getEmployees , getEmployeeById };
```

### `Server/src/controllers/employeeRequestController.js`

```js
const User = require("../models/User");
const Organization = require("../models/Organization");
const RegistrationRequest = require("../models/RegistrationRequest");
const bcrypt = require("bcrypt");

//Employee Registration api

const registerEmployee = async (request , response) => {
    try{

        const {name,email,password,companyCode} = request.body;

        if(!name || !email || !password || !companyCode){
            return response.status(400).json({
                message:"Provide all credentials !",
            });
        }

        //Check whether email already exist in the collection or not 
        const existingUser = await User.findOne({
            email : email.trim().toLowerCase(),
        });

        if(existingUser){
            return response.status(409).json({
                message : "Email Already  Registered!",
            });
        }

        //Chek whether user registration request already exist or not 
        const existingRequest = await RegistrationRequest.findOne({
            email:email.trim().toLowerCase(),
        })

        if(existingRequest){
            return response.status(409).json({
                message:"registration request already exist!",
            });
        }

        //Find organization using companyCode 
        const organization = await Organization.findOne({
            companyCode:companyCode.trim().toLowerCase(),
        });

        if(!organization){
            return response.status(404).json({
                message:"Invalid company code!"
            });
        }

        //HashPassword
        const hashPass = await  bcrypt.hash(password ,10);
        
        //Create registration request
        const newRequest = await RegistrationRequest.create({
            name,
            email:email.trim().toLowerCase(),
            password:hashPass,
            organization:organization._id,
        });

        return response.status(201).json({
            message:"Registration request submitted successfully",
            requestId:newRequest._id,
            status:newRequest.status,
        });


    }catch(err){
        return response.status(500).json({
            message:"Server Error!",
            error:err.message,
        });
    }    
}

const getPendingRequests = async (request , response) => {

    try{

        const requests = await RegistrationRequest.find({
            organization : request.user.organization,
            status : "PENDING",
        })
        .select("-password")
        .sort({createdAt : -1});

        return response.status(200).json({
            message:"Pending requests fetched successfully!",
            totalRequests:requests.length,
            requests,
        });

    }catch(err){
        return response.status(500).json({
            message:"Server Error!",
        });
    }
     
}

const approveEmployeeRequest = async (request , response) => {
    try{

        const { requestId } = request.params;

        const employeeRequest = await RegistrationRequest.findOne({
            _id: requestId,
            organization :request.user.organization , 
            status : "PENDING",
        });

        if(!employeeRequest){
            return response.status(404).json({
                message:"Pending registration request not found!"
            })
        }

        const newEmployee = await User.create({
            name:employeeRequest.name,
            email:employeeRequest.email,
            password:employeeRequest.password,
            role: "EMPLOYEE",
            organization : employeeRequest.organization
        });


        employeeRequest.status = "APPROVED";

        await employeeRequest.save();

        return response.status(200).json({
            message: "Employee approved successfully!",
            employee: {
                id: newEmployee._id,
                name: newEmployee.name,
                email: newEmployee.email,
                role: newEmployee.role
            }
        });
        

    }catch(err){
        return response.status(500).json({
            message:"Server Error!",
            error:err.message,
        });
    }
}

const rejectEmployeeRequest = async (request , response) => {
    try{

        const  { requestId } = request.params;

        const employeeRequest = await RegistrationRequest.findOne({
            _id: requestId,
            organization :request.user.organization , 
            status : "PENDING",
        });

        if (!employeeRequest) {
            return response.status(404).json({
                message: "Pending registration request not found!"
            });
        }

        employeeRequest.status = "REJECTED";

        await employeeRequest.save();

        return response.status(200).json({
            message: "Employee registration request rejected successfully!",
            requestId: employeeRequest._id,
            status: employeeRequest.status
        });


    }catch{
        return response.status(500).json({
            message: "Server Error!",
            error:err.message,
        });
    }
}
module.exports={ 
                    registerEmployee ,
                    getPendingRequests , 
                    approveEmployeeRequest ,
                    rejectEmployeeRequest
                };
```

### `Server/src/controllers/healthController.js`

```js
const getHealth = (request , response) =>{
     response.json({
        success: true , 
        message: "Staff-Sync API is running!",
    });
};

module.exports = {getHealth} ;
```

### `Server/src/controllers/organizationSettingsController.js`

```js
const OrganizationSettings = require("../models/OrganizationSettings");
const organizationSetiings = require("../models/OrganizationSettings");

const getOrgSettings = async (request , response) => {
    try{
        const settings = await OrganizationSettings.findOne({
            organization : request.user.organization
        });

        if(!settings){
            return response.status(404).json({
                message : "Organization Settings Not found!",
            });
        }

        return response.status(200).json({
            message: "Organization Settings fetched Successfully!",
            settings,
        })

    }catch(err){
        return resposne.status(500).json({
            message:"Server Error",
            error:err.message,
        })
    }
}

const updateWeeklyOffDays = async (request , response) => {
    try {
        const { weeklyOffDays } = request.body;

        const isValid =
            (Array.isArray(weeklyOffDays) &&
             weeklyOffDays.length === 1 &&
             weeklyOffDays[0] === "Sunday") ||

            (Array.isArray(weeklyOffDays) &&
             weeklyOffDays.length === 2 &&
             weeklyOffDays.includes("Saturday") &&
             weeklyOffDays.includes("Sunday"));

        if (!isValid) {
            return response.status(400).json({
                message: "Select either Sunday only or Saturday and Sunday!"
            });
        }

        const settings = await OrganizationSettings.findOneAndUpdate(
            { organization: request.user.organization },
            { weeklyOffDays },
            { new: true, upsert: true, runValidators: true }
        );

        return response.status(200).json({
            message: "Weekly off settings updated successfully!",
            settings
        });

    }catch(err){
        return response.status(500).json({
            message : "Server Error!",
            error:err.message ,
        });
    }
}

module.exports = {getOrgSettings , updateWeeklyOffDays};
```

### `Server/src/middleware/authMiddleware.js`

```js

const JWT = require("jsonwebtoken");

// Middleware to verify JWT token
const verify_token = (request, response, next) => {

    try {

        // STEP 1: Authorization header retrieve karna.
        // Frontend request ke saath Authorization header mein JWT bhejega.
        const authHeader = request.headers.authorization;

        // STEP 2: Check whether Authorization header exists
        // aur uska format Bearer token hai ya nahi.
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return response.status(401).json({
                message: "Authentication token required!"
            });
        }

        // STEP 3: Extract JWT from Authorization header.
        // Header format: "Bearer <token>"
        // split(" ") string ko space ke basis par array mein divide karta hai.
        // Index 1 par actual token hota hai.
        const token = authHeader.split(" ")[1];

        // STEP 4: Verify JWT.
        // JWT.verify() signature aur expiry check karta hai.
        // Valid hone par decoded payload return karta hai.
        const decoded = JWT.verify(token, process.env.JWT_SECRET);

        // STEP 5: Decoded user information request object mein attach karna.
        // Is information ko next middleware/controller access kar sakta hai.
        request.user = decoded;

        // STEP 6: Middleware successfully complete.
        // Express ko next middleware/controller execute karne ke liye bolna.
        next();

    } catch (err) {

        // Invalid signature, expired token ya verification error.
        return response.status(401).json({
            message: "Invalid or expired token!"
        });
    }
};

module.exports = { verify_token };
```

### `Server/src/middleware/roleMiddleware.js`

```js
//Used to check if looged-in user has required permission or not 

const checkRoles = (...allowedRoles) => {
    return (request , response , next) => {

        if(!allowedRoles.includes(request.user.role)){

            return response.status(403).json({
                message:"Access Forbidden!"
            });
        }
        next();

    };

};

module.exports = {checkRoles};
```

### `Server/src/models/Attendance.js`

```js
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    organization: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: [
            "Not Marked",
            "Present",
            "Late",
            "Absent",
            "Leave"
        ],
        default: "Not Marked"
    },

    checkIn: {
        type: Date,
        default: null
    }

}, { timestamps: true });

// One attendance record per employee per day
attendanceSchema.index(
    { employee: 1, date: 1 },
    { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
```

### `Server/src/models/Organization.js`

```js
const mongoose = require("mongoose");

const organizationSchema =  new mongoose.Schema({
    name:{
        type: String,
        required:true,
        trim:true,
    },

    companyCode:{
        type:String,
        required:true,
        unique:true,
        uppercase:true,
        trim:true,

    },

    workingHours: {
        startTime: {
            type: String,
            required: true
        },
        endTime: {
            type: String,
            required: true
        }
    },

    workingDays: {
        type: [String],
        default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    } 
    
},{ timestamps : true });

module.exports = mongoose.model("Organization" , organizationSchema)
```

### `Server/src/models/OrganizationSettings.js`

```js
const mongoose = require("mongoose");

const organizationSettingsSchema =  new mongoose.Schema({
    organization : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Organization",
        required :true,
        unique :true,
    },
    
    weeklyOffDays :{
        type:[String],
        enum:["Monday" , "Tuesday" , "Wednesday" , "Thursday" , "Friday" , "Saturday" , "Sunday"],
        default : ["Sunday"],

    }
},{timestamps:true});

module.exports = mongoose.model("organizationSettings" , organizationSettingsSchema);
```

### `Server/src/models/RegistrationRequest.js`

```js
const mongoose = require("mongoose");

const registrationrequestSchema = new mongoose.Schema({

    name:{
        type:String,
        required:true,
        trim:true,
    },

    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
    },

    password:{
        type:String,
        required:true,
    },

    organization:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Organization",
        required:true,
    },

    status:{
        type:String,
        enum:["PENDING", "APPROVED" , "REJECTED"],
        default:"PENDING",
    }


},{timestamps:true});

module.exports = mongoose.model("RegistrationRequest" , registrationrequestSchema);
```

### `Server/src/models/User.js`

```js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required :true,
        trim:true,
    },

    email:{
        type:String,
        required :true,
        unique:true,
        lowercase:true,
        trim:true,
    },

    password:{
        type:String,
        required:true,
    },

    role:{
        type:String,
        enum:["HIRING_MANAGER" , "TEAM_MANAGER" , "EMPLOYEE"],
        required :true,
    },

    organization:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Organization",
        required:true,
    },
},{timestamps:true});
module.exports = mongoose.model("User" , userSchema);
```

### `Server/src/routes/attendanceRoutes.js`

```js
const express = require("express");
const router = express.Router();

const { checkIn } = require("../controllers/attendanceController");

const { verify_token } = require("../middleware/authMiddleware");
const { checkRoles } = require("../middleware/roleMiddleware");

router.post(
    "/check-in",
    verify_token,
    checkRoles("Employee"),
    checkIn
);

module.exports = router;
```

### `Server/src/routes/authRoutes.js`

```js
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
```

### `Server/src/routes/employeeRequestRoutes.js`

```js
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
```

### `Server/src/routes/employeeRoutes.js`

```js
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
```

### `Server/src/routes/healthRoutes.js`

```js
const express = require("express");
const router = express.Router();
const {getHealth} = require("../controllers/healthController");

router.get("/" , getHealth);

module.exports = router;
```

### `Server/src/routes/organizationSettingsRoutes.js`

```js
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
```
