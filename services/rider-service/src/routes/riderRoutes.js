
const express = require("express");
const router = express.Router();

const {
    getProfile,
    updateProfile,
    updateAvailability
} = require("../controllers/riderController");

const authMiddleware = require("../middleware/auth");

router.get("/profile", authMiddleware, getProfile);

router.put("/profile", authMiddleware, updateProfile);

router.patch("/availability", authMiddleware, updateAvailability);

module.exports = router;
