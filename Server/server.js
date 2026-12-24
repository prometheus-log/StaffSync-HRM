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

