
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Rider = require("../models/Rider");

// REGISTER RIDER
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      vehicleNumber
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingRider = await Rider.findOne({
      email: normalizedEmail
    });

    if (existingRider) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const rider = await Rider.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      vehicleNumber
    });

    res.status(201).json({
      message: "Rider registered successfully",
      rider: {
        id: rider._id,
        name: rider.name,
        email: rider.email,
        phone: rider.phone,
        vehicleNumber: rider.vehicleNumber,
        isAvailable: rider.isAvailable
      }
    });

  } catch (error) {
    console.error("Rider registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    res.status(500).json({
      message: "Server error"
    });
  }
};


// RIDER LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const rider = await Rider.findOne({
      email: email.trim().toLowerCase()
    });

    if (!rider) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    if (!rider.isActive) {
      return res.status(403).json({
        message: "Your rider account is inactive"
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      rider.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: rider._id.toString(),
        email: rider.email,
        role: "rider"
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.json({
      message: "Rider login successful",
      token,
      rider: {
        id: rider._id,
        name: rider.name,
        email: rider.email,
        phone: rider.phone,
        vehicleNumber: rider.vehicleNumber,
        isAvailable: rider.isAvailable
      }
    });

  } catch (error) {
    console.error("Rider login error:", error);

    res.status(500).json({
      message: "Server error"
    });
  }
};


module.exports = {
  register,
  login
};
