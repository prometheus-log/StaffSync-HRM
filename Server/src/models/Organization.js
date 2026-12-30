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