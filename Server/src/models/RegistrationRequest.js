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