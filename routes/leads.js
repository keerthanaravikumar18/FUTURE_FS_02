
const express = require("express");
const mongoose = require("mongoose");
const Lead = require("../models/Lead");
const protect = require("../middleware/auth");

const router = express.Router();

// Get all leads
router.get("/", protect, async (req, res) => {
    try {
        const leads = await Lead.find().sort({ createdAt: -1 });

        res.json({
            success: true,
            leads
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch leads."
        });
    }
});

// Add new lead
router.post("/", protect, async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            source,
            status,
            notes,
            followUpDate
        } = req.body;

        if (!name || !email || !source) {
            return res.status(400).json({
                success: false,
                message: "Name, email and source are required."
            });
        }

        const lead = await Lead.create({
            name,
            email,
            phone,
            source,
            status: status || "New",
            notes: notes && notes.trim()
                ? [{ content: notes.trim() }]
                : [],
            followUpDate: followUpDate || null
        });

        res.status(201).json({
            success: true,
            message: "Lead added successfully!",
            lead
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Unable to add lead."
        });
    }
});

// Update lead details and status
router.put("/:id", protect, async (req, res) => {
    try {
        const allowedFields = [
            "name",
            "email",
            "phone",
            "source",
            "status"
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const lead = await Lead.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found."
            });
        }

        res.json({
            success: true,
            message: "Lead updated successfully!",
            lead
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Unable to update lead."
        });
    }
});

// Delete lead
router.delete("/:id", protect, async (req, res) => {
    try {
        const lead = await Lead.findByIdAndDelete(req.params.id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found."
            });
        }

        res.json({
            success: true,
            message: "Lead deleted successfully!"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Unable to delete lead."
        });
    }
});

// Add note to a lead
router.post("/:id/notes", protect, async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note cannot be empty."
            });
        }

        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found."
            });
        }

        lead.notes.push({
            content: content.trim()
        });

        await lead.save();

        res.json({
            success: true,
            message: "Note added successfully!",
            lead
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to add note."
        });
    }
});

// Update follow-up date
router.patch("/:id/follow-up", protect, async (req, res) => {
    try {
        const { followUpDate } = req.body;

        if (
            followUpDate &&
            Number.isNaN(Date.parse(followUpDate))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid follow-up date."
            });
        }

        const lead = await Lead.findByIdAndUpdate(
            req.params.id,
            {
                followUpDate: followUpDate || null
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "Lead not found."
            });
        }

        res.json({
            success: true,
            message: "Follow-up updated successfully!",
            lead
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Unable to update follow-up."
        });
    }
});

module.exports = router;
