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