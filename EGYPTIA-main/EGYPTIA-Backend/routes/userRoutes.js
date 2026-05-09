import express from "express";
import { changePassword, deleteAccount, getProfile, updateProfile } from "../controllers/userController.js";
import upload from "../middlewares/uploadMiddleware.js";
const router = express.Router();

function uploadProfilePicture(req, res, next) {
    upload.single("picture")(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || "File upload failed" });
        }
        next();
    });
}

// Get Profile
router.get('/profile',getProfile);

// Update Profile
router.patch('/update', uploadProfilePicture, updateProfile);

// change Password
router.patch('/changepassword',changePassword);

// delete account
router.post('/deleteaccount',deleteAccount);


export default router;