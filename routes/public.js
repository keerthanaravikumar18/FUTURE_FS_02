const express = require("express");
const Lead = require("../models/Lead");

const router = express.Router();

// Public contact form
router.post("/enquiry", async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required."
            });
        }

        const lead = await Lead.create({
            name,
            email,
            phone,
            source: "Website",
            status: "New",
            notes: message ? [{ content: message }] : []
        });

        res.status(201).json({
            success: true,
            message: "Your enquiry has been submitted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to submit your enquiry."
        });
    }
});

module.exports = router;