import mongoose from "mongoose";
import User from "../models/userModel.js";
import bcrypt from "bcryptjs";

function escapeRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Get current user data
// GET /api/user/getprofile
const getProfile = async(req,res)=>{
    try {
        const user= req.user;
        const picture = user.picture
            ? `${req.protocol}://${req.get("host")}${user.picture}`
            : "";
        return res.status(200).json({
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role || "user",
            picture,
            dateOfBirth: user.dateOfBirth
                ? user.dateOfBirth.toISOString().slice(0, 10)
                : "",
            phone: user.phone || "",
            location: user.location || "",
            newsletterSubscribed: Boolean(user.newsletterSubscribed),
            notifyEmail: user.notifyEmail !== false,
            createdAt: user.createdAt ? user.createdAt.toISOString() : null,
        });
    } catch (error) {

    return res.status(500).json({message :"Server Error",error: error.message});
        
    }
}

// update user profile
// PATCH /api/user/update (multipart: optional picture + text fields)
function normalizeEmailInput(raw) {
    if (raw == null) return "";
    const v = Array.isArray(raw) ? raw[0] : raw;
    return String(v).replace(/^\uFEFF/, "").trim().toLowerCase();
}

const updateProfile = async (req, res) => {
    try {
        const me = req.user;
        const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
        const userId =
            me._id instanceof mongoose.Types.ObjectId
                ? me._id
                : new mongoose.Types.ObjectId(String(me._id));

        const emailNorm = normalizeEmailInput(body.email);
        const currentEmailLower = String(me.email || "").trim().toLowerCase();
        const emailChanging = Boolean(emailNorm && emailNorm !== currentEmailLower);

        if (emailChanging) {
            const rx = new RegExp(`^${escapeRegex(emailNorm)}$`, "i");
            const taken = await User.findOne({
                _id: { $ne: userId },
                email: rx,
            })
                .select("_id")
                .lean();
            if (taken) {
                return res.status(400).json({ message: "Email already in use in another account" });
            }
        }

        const $set = {};

        if (req.file) {
            $set.picture = `/uploads/user/${req.file.filename}`;
        }

        if (body.firstName !== undefined) {
            const t = String(Array.isArray(body.firstName) ? body.firstName[0] : body.firstName).trim();
            if (t) $set.firstName = t;
        }
        if (body.lastName !== undefined) {
            const t = String(Array.isArray(body.lastName) ? body.lastName[0] : body.lastName).trim();
            if (t) $set.lastName = t;
        }
        if (body.email !== undefined && emailNorm && emailChanging) {
            $set.email = emailNorm;
        }
        if (body.phone !== undefined) {
            const p = Array.isArray(body.phone) ? body.phone[0] : body.phone;
            $set.phone = String(p ?? "").trim();
        }
        if (body.location !== undefined) {
            const loc = Array.isArray(body.location) ? body.location[0] : body.location;
            $set.location = String(loc ?? "").trim();
        }

        if (body.dateOfBirth !== undefined) {
            const dobRaw = Array.isArray(body.dateOfBirth) ? body.dateOfBirth[0] : body.dateOfBirth;
            const raw = String(dobRaw ?? "").trim();
            if (!raw) {
                $set.dateOfBirth = null;
            } else {
                const d = new Date(raw);
                $set.dateOfBirth = Number.isNaN(d.getTime()) ? null : d;
            }
        }

        const truthy = (v) => v === true || v === "true" || v === "on" || v === "1";
        if (body.newsletterSubscribed !== undefined) {
            $set.newsletterSubscribed = truthy(body.newsletterSubscribed);
        }
        if (body.notifyEmail !== undefined) {
            $set.notifyEmail = truthy(body.notifyEmail);
        }

        if (Object.keys($set).length === 0) {
            return res.status(200).json({ message: "Profile updated successfully" });
        }

        const updated = await User.findByIdAndUpdate(userId, { $set }, { returnDocument: "after" });
        if (!updated) {
            return res.status(404).json({ message: "User not found" });
        }
        const pictureUrl = updated.picture
            ? `${req.protocol}://${req.get("host")}${updated.picture}`
            : "";
        return res.status(200).json({
            message: "Profile updated successfully",
            picture: pictureUrl,
        });
    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(400).json({ message: "Email already in use in another account" });
        }
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// Change password for user
// PATCH /api/user/changepassword
const changePassword = async (req,res)=>{
    try {
        const user = req.user;
        const {oldPassword,newPassword}=req.body;
        if (!oldPassword || !newPassword) {
            return res.status(422).json({message:"Please fill in all fields"})
        }
        const PasswordHashed = await bcrypt.hash(newPassword,10);
        const passwordMatch = await bcrypt.compare(oldPassword,user.password);
        if (passwordMatch) {
               user.password = PasswordHashed;
               user.passwordChangedAt = new Date();
               await user.save();
               return res.status(200).json({message:"Password updated successfuly"});
        }
        return res.status(422).json({message:"old password isn't true"})
        
       
        
    } catch (error) {
        return res.status(500).json({message :"Server Error",error: error.message})
    }
}

// Delete account handler
// /api/user/deleteaccount
const deleteAccount = async (req,res)=>{
   try {
        const password = req.body.password;
        const user = req.user
        if (!password) {
            return res.status(400).json({message:"please enter your password"});
        }
        const passwordMatch = await bcrypt.compare(password,user.password);
        if (passwordMatch){
            await user.deleteOne();
            return res.status(200).json({message:"account deleted"});
        }
        return res.status(403).json({message:"Password is incorrect"});
   } catch (error) {
    return res.status(500).json({message :"Server Error",error: error.message});
   }
}
export {getProfile,updateProfile,changePassword,deleteAccount};