const getHealth = (request , response) =>{
     response.json({
        success: true , 
        message: "Staff-Sync API is running!",
    });

};

module.exports = {getHealth} ;