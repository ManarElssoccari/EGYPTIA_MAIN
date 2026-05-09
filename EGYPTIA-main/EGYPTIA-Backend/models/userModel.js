import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    firstName:{
        type: String,
        required:true,
    },
    lastName:{
        type: String,
        required:true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        default: "",
    },
    authProvider: {
        type: String,
        enum: ["local", "google", "facebook"],
        default: "local",
    },
    authProviderId: {
        type: String,
        default: "",
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    picture:{
        type:String,
        default:"",
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    passwordChangedAt: Date,
    dateOfBirth: { type: Date, default: null },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    newsletterSubscribed: { type: Boolean, default: false },
    notifyEmail: { type: Boolean, default: true },
});

const User = mongoose.model('Users',userSchema);

export default User;