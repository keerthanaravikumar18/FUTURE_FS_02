
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const readline = require("readline");

const User = require("../models/User");

dotenv.config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => {
        rl.question(question, answer => resolve(answer.trim()));
    });
}

async function createAdmin() {
    try {
        console.log("\n===== ClientFlow Admin Setup =====\n");

        const name = await ask("Enter admin name: ");
        const email = (await ask("Enter admin email: ")).toLowerCase();
        const password = await ask("Create admin password (minimum 8 characters): ");

        if (!name || !email || password.length < 8) {
            throw new Error("Please enter valid details. Password must have at least 8 characters.");
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("\nMongoDB connected.");

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error("An account with this email already exists.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name,
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("\nAdmin account created successfully!");
        console.log("You can now login to ClientFlow.");

    } catch (error) {
        console.log("\nSetup error:", error.message);
    } finally {
        await mongoose.disconnect().catch(() => {});
        rl.close();
    }
}

createAdmin();
