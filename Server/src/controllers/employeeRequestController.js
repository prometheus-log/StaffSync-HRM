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