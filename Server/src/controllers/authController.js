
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
