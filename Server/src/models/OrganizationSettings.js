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
