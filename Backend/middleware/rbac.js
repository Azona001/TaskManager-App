const ROLE_HIERARCHY = {
  admin: 3,
  manager: 2,
  member: 1,
};

const requireMinRole = (minimumRole) => {
  return (req, res, next) => {
    const userRole = req.user.role; //user object is attached to request by Auth middleware

    //Look up the numeric level of the user's role and the required role
    const userLevel = ROLE_HIERARCHY[userRole];
    const requiredLevel = ROLE_HIERARCHY[minimumRole];

    //If the user's level is below required level, block request
    if (userLevel < requiredLevel) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${minimumRole}`,
      });
    }

    next();
  };
};

module.exports = { requireMinRole };
