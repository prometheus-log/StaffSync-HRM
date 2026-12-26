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
},{ timestamps : true });

module.exports = mongoose.model("Organization" , organizationSchema)