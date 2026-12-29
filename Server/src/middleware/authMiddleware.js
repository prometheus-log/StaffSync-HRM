
const JWT = require("jsonwebtoken");

// Middleware to verify JWT token
const verify_token = (request, response, next) => {

    try {

        // STEP 1: Authorization header retrieve karna.
        // Frontend request ke saath Authorization header mein JWT bhejega.
        const authHeader = request.headers.authorization;

        // STEP 2: Check whether Authorization header exists
        // aur uska format Bearer token hai ya nahi.
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return response.status(401).json({
                message: "Authentication token required!"
            });
        }

        // STEP 3: Extract JWT from Authorization header.
        // Header format: "Bearer <token>"
        // split(" ") string ko space ke basis par array mein divide karta hai.
        // Index 1 par actual token hota hai.
        const token = authHeader.split(" ")[1];

        // STEP 4: Verify JWT.
        // JWT.verify() signature aur expiry check karta hai.
        // Valid hone par decoded payload return karta hai.
        const decoded = JWT.verify(token, process.env.JWT_SECRET);

        // STEP 5: Decoded user information request object mein attach karna.
        // Is information ko next middleware/controller access kar sakta hai.
        request.user = decoded;

        // STEP 6: Middleware successfully complete.
        // Express ko next middleware/controller execute karne ke liye bolna.
        next();

    } catch (err) {

        // Invalid signature, expired token ya verification error.
        return response.status(401).json({
            message: "Invalid or expired token!"
        });
    }
};

module.exports = { verify_token };
