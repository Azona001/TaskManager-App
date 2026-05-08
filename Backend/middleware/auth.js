const jwt = require("jsonwebtoken");
const { User } = require("../models");

const auth = async (req, res, next) => {
  try {
    //extract token from Authorization header
    const token = req.header("Authorization");

    //if no token provided, block request
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided, authorization denied",
      });
    }

    //Remove the 'Bearer' prefix if it exists to get the raw token string
    const actualToken = token.startsWith("Bearer")
      ? token.split(" ")[1]
      : token;

    //Verify the token using the JWT secret fom .env
    const decoded = jwt.verify(actualToken, process.env.JWT_SECRET);

    //use user_id  from decoded token to find user in database
    const user = await User.findByPk(decoded.userId);

    //if no user exist with that id, token invalid
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Token is valid but user not found",
      });
    }

    //if user account deactivated, block request
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: "Account is deactivated",
      });
    }

    //attach user object to the request so controllers can access it
    req.user = user;

    //call next() to pass the request on to the controller
    next();
  } catch (error) {
    console.error("Auth middleware error", error.message);

    // specific JWT errors
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired, please login again",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error in authentication",
    });
  }
};

module.exports = { auth };
