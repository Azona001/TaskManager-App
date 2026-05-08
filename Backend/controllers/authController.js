const jwt = require("jsonwebtoken");
const { User } = require("../models");

const generateToken = (userId) => {
  return jwt.sign(
    { userId }, //payload
    process.env.JWT_SECRET, //the secret key
    { expiresIn: "7d" }, //options(token expires in 7 days)
  );
};

//Register
const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    //Validate that fields are present
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username, email and password",
      });
    }

    //check if a user already exists with the same email or username
    //using Op.or
    const { Op } = require("sequelize");
    const existingUser = await User.scope("withPassword").findOne({
      where: {
        [Op.or]: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with  username or email",
      });
    }

    //first user to register gets the admin role automatically
    const userCount = await User.count();
    const assignedRole = userCount === 0 ? "admin" : role || "member";

    //create the user - beforeSave hook will hash the password
    const user = await User.create({
      username,
      email,
      password,
      role: assignedRole,
    });

    //Generate a token for the new user so they're logged in immediately
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    //sequelizer error-handler
    if (error.name === "SequelizeUniqueConstraintError") {
      const field = error.errors[0]?.path || "field";
      return res.status(400).json({
        success: false,
        message: `${field} already exists`,
      });
    }

    if (error.name === "SequelizeValidationError") {
      const messages = error.errors.map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(". "),
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};

//Login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username and password",
      });
    }

    //use the withPassword scope to include the password
    const user = await User.scope("withPassword").findOne({
      where: { username },
    });

    //generic "Invalid credentials" message
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: "Account is deactivated",
      });
    }

    //check password
    const isPasswordValid = await user.comparePassword(password); //comparePassword is a prototype method defined on the User model

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    //if password valid, generate token
    const token = generateToken(user.id);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

//Get profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching profile",
    });
  }
};

// ─── Update Profile ───────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { username, email } = req.body;
    const user = await User.findByPk(req.user.id);

    // Check if the new username or email is already taken by another user
    const { Op } = require("sequelize");
    const existing = await User.findOne({
      where: {
        [Op.or]: [{ username }, { email }],
        // Exclude the current user from the check
        // so they can keep their existing username/email
        [Op.not]: [{ id: req.user.id }],
      },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Username or email already taken",
      });
    }

    await user.update({ username, email });

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error updating profile",
    });
  }
};

// ─── Update Password ──────────────────────────────────────────────
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide current and new password",
      });
    }

    // Fetch the user with their password hash
    const user = await User.scope("withPassword").findByPk(req.user.id);

    // Verify the current password is correct before allowing a change
    const isValid = await user.comparePassword(currentPassword);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Update the password — the beforeSave hook will hash it automatically
    await user.update({ password: newPassword });

    res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Update password error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error updating password",
    });
  }
};

module.exports = { register, login, getProfile, updateProfile, updatePassword };
