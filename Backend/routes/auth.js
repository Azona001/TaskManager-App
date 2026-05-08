const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile,
  updatePassword,
} = require("../controllers/authController");
const { auth } = require("../middleware/auth");

//Public routes - no token required
//Anyone can register or Login
router.post("/register", register);
router.post("/login", login);

//Protected route - auth middleware runs first to verify token
//if token verified, req.user is attached and getProfile runs
router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.put("/password", auth, updatePassword);

module.exports = router;
