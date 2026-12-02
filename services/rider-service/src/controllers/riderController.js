
const Rider = require("../models/Rider");

// GET /api/riders/profile
const getProfile = async (req, res) => {
    try {
        const rider = await Rider.findById(req.rider.id).select("-password");

        if (!rider) {
            return res.status(404).json({
                success: false,
                message: "Rider not found"
            });
        }

        res.status(200).json({
            success: true,
            rider
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// PUT /api/riders/profile
const updateProfile = async (req, res) => {
    try {
        const { name, phone, vehicleNumber } = req.body;

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (phone !== undefined) updates.phone = phone;
        if (vehicleNumber !== undefined) {
            updates.vehicleNumber = vehicleNumber;
        }

        const rider = await Rider.findByIdAndUpdate(
            req.rider.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!rider) {
            return res.status(404).json({
                success: false,
                message: "Rider not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            rider
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// PATCH /api/riders/availability
const updateAvailability = async (req, res) => {
    try {
        const { isAvailable } = req.body;

        if (typeof isAvailable !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isAvailable must be true or false"
            });
        }

        const rider = await Rider.findById(req.rider.id);

        if (!rider) {
            return res.status(404).json({
                success: false,
                message: "Rider not found"
            });
        }

        if (!rider.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive"
            });
        }

        rider.isAvailable = isAvailable;
        await rider.save();

        res.status(200).json({
            success: true,
            message: isAvailable
                ? "You are now online"
                : "You are now offline",
            isAvailable: rider.isAvailable
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    updateAvailability
};
