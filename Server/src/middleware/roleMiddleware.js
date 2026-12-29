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