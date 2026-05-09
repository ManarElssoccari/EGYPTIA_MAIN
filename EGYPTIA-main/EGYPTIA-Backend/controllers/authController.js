import User from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { OAuth2Client } from 'google-auth-library'
import nodeFetch from "node-fetch";

function jwtSecret() {
    return String(process.env.SECRET ?? '').trim().replace(/^["']|["']$/g, '');
}

const accessTokenSecret = jwtSecret();

const fetchFn = globalThis.fetch ? globalThis.fetch.bind(globalThis) : nodeFetch;

/** Trim + lowercase so login matches ADMIN_EMAIL in .env regardless of typing. */
function normalizeEmail(email) {
    if (typeof email !== 'string') return '';
    return email.trim().toLowerCase();
}

/** Case-insensitive lookup so existing DB rows still match after normalization. */
async function findUserByEmail(rawEmail) {
    const n = normalizeEmail(rawEmail);
    if (!n) return null;
    return User.findOne({
        $expr: { $eq: [{ $toLower: '$email' }, n] },
    });
}



// register new user and add to database
// POST /api/auth/signup
const register = async (req,res)=>{
    try {
        const {firstName, lastName , email, password }=req.body;

        if (!firstName ||!lastName|| !email ||!password) {
            return res.status(422).json({message: "please fill in all fields"});
        }

        const emailNorm = normalizeEmail(email);
        const reserved = normalizeEmail(process.env.ADMIN_EMAIL || '');
        if (reserved && emailNorm === reserved) {
            return res.status(400).json({
                message: 'This email is reserved for the administrator account. Use a different email or sign in as admin.',
            });
        }

        let user = await findUserByEmail(email);
        if(user){
           return res.status(400).json({message: "Account with same Email exists"});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        user = new User({
            firstName,
            lastName,
            email: emailNorm,
            password: hashedPassword,
            role: "user",
        });
        await user.save();
        res.status(201).json({message: "User registered Successfully"});

        
    } catch (error) {
        return res.status(500).json({message :"Server Error",error: error.message});
    }
}

// login user
// POST /api/auth/login
const login = async (req,res)=>{
    try {
        const {email,password} = req.body;
        if (!email || !password) {
            return res.status(422).json({message:"Please fill in all the fields"})
        }
        if (!accessTokenSecret) {
            return res.status(500).json({ message: 'Server misconfiguration: SECRET is not set' });
        }
        const user = await findUserByEmail(email);
        if (!user) {
            return res.status(401).json({message: "Email or password is invalid"})   
        }
        if (!user.password) {
            return res.status(401).json({
                message: "This account uses Google or Facebook sign-in. Use the social login buttons.",
            })
        }
        const passwordMatch = await bcrypt.compare(password,user.password);
        if (!passwordMatch) {
            return res.status(401).json({message: "Email or password is invalid"})
        }

        const role = user.role === "admin" ? "admin" : "user";
        const name = `${user.firstName} ${user.lastName}`.trim();
        const accessToken = await jwt.sign(
            {
                userId: user._id,
                role,
                iat: Math.floor(Date.now() / 1000),
            },
            accessTokenSecret
        );
        return res.status(200).json({
            id: user._id,
            name,
            email: user.email,
            role,
            accessToken,
        });
    } catch (error) {
        return res.status(500).json({message :"Server Error",error: error.message});

    }
}

// POST /api/auth/register-admin — requires x-admin-setup-secret matching ADMIN_SETUP_SECRET
const registerAdmin = async (req, res) => {
    try {
        const secret =
            req.headers["x-admin-setup-secret"] || req.body?.setupSecret;
        if (!process.env.ADMIN_SETUP_SECRET || secret !== process.env.ADMIN_SETUP_SECRET) {
            return res.status(403).json({ message: "Not allowed" });
        }
        const { firstName, lastName, email, password } = req.body;
        if (!firstName || !lastName || !email || !password) {
            return res.status(422).json({ message: "please fill in all fields" });
        }
        const emailNorm = normalizeEmail(email);
        let user = await findUserByEmail(emailNorm);
        if (user) {
            user.role = "admin";
            user.firstName = firstName;
            user.lastName = lastName;
            user.email = emailNorm;
            user.password = await bcrypt.hash(password, 10);
            await user.save();
            return res.status(200).json({ message: "Account updated to admin" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        user = new User({
            firstName,
            lastName,
            email: emailNorm,
            password: hashedPassword,
            role: "admin",
            authProvider: "local",
        });
        await user.save();
        return res.status(201).json({ message: "Admin account created" });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

function issueAuthResponse(user, res) {
    const role = user.role === "admin" ? "admin" : "user";
    const name = `${user.firstName} ${user.lastName}`.trim();
    const accessToken = jwt.sign(
        {
            userId: user._id,
            role,
            iat: Math.floor(Date.now() / 1000),
        },
        accessTokenSecret
    );
    return res.status(200).json({
        id: user._id,
        name,
        email: user.email,
        role,
        accessToken,
    });
}

// POST /api/auth/google  { credential } — Google Identity Services JWT
const googleAuth = async (req, res) => {
    try {
        const { credential } = req.body;
        if (!credential) {
            return res.status(422).json({ message: "Missing Google credential" });
        }
        if (!accessTokenSecret) {
            return res.status(500).json({ message: "Server misconfiguration: SECRET is not set" });
        }
        const clientId = String(process.env.GOOGLE_CLIENT_ID || "")
            .trim()
            .replace(/^["']|["']$/g, "");
        if (!clientId) {
            return res.status(503).json({ message: "Google sign-in is not configured on the server" });
        }
        const client = new OAuth2Client(clientId);
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: clientId,
        });
        const payload = ticket.getPayload();
        if (!payload?.sub) {
            return res.status(401).json({ message: "Invalid Google token" });
        }
        const sub = String(payload.sub);
        const emailNorm = normalizeEmail(payload.email || "");
        if (!emailNorm) {
            return res.status(400).json({
                message: "Google did not provide an email. Grant email permission or try another method.",
            });
        }
        const firstName = String(payload.given_name || "Google").slice(0, 80);
        const lastName = String(payload.family_name || "User").slice(0, 80);

        let user = await User.findOne({ authProvider: "google", authProviderId: sub });
        if (!user) {
            user = await findUserByEmail(emailNorm);
        }
        if (user) {
            if (user.authProvider === "facebook") {
                return res.status(409).json({
                    message: "This email is registered with Facebook. Use Facebook sign-in.",
                });
            }
            if (user.authProvider === "local" && user.password) {
                return res.status(409).json({
                    message:
                        "An account with this email already exists with a password. Sign in with email and password.",
                });
            }
            user.authProvider = "google";
            user.authProviderId = sub;
            user.email = emailNorm;
            user.firstName = firstName || user.firstName;
            user.lastName = lastName || user.lastName;
            await user.save();
            return issueAuthResponse(user, res);
        }

        const reserved = normalizeEmail(process.env.ADMIN_EMAIL || "");
        if (reserved && emailNorm === reserved) {
            return res.status(400).json({ message: "This email is reserved for the administrator account." });
        }

        user = new User({
            firstName,
            lastName,
            email: emailNorm,
            password: "",
            authProvider: "google",
            authProviderId: sub,
            role: "user",
        });
        await user.save();
        return issueAuthResponse(user, res);
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// POST /api/auth/facebook  { accessToken }
const facebookAuth = async (req, res) => {
    try {
        const { accessToken } = req.body;
        if (!accessToken) {
            return res.status(422).json({ message: "Missing Facebook access token" });
        }
        if (!accessTokenSecret) {
            return res.status(500).json({ message: "Server misconfiguration: SECRET is not set" });
        }
        const appId = String(process.env.FACEBOOK_APP_ID || "")
            .trim()
            .replace(/^["']|["']$/g, "");
        const appSecret = String(process.env.FACEBOOK_APP_SECRET || "")
            .trim()
            .replace(/^["']|["']$/g, "");
        if (!appId || !appSecret) {
            return res.status(503).json({ message: "Facebook sign-in is not configured on the server" });
        }

        const debugUrl =
            `https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(accessToken)}` +
            `&access_token=${encodeURIComponent(appId + "|" + appSecret)}`;
        const dbg = await fetchFn(debugUrl);
        const dbgJson = await dbg.json();
        const data = dbgJson?.data;
        if (!data?.is_valid || String(data.app_id) !== appId) {
            return res.status(401).json({ message: "Invalid Facebook session" });
        }

        const meUrl =
            `https://graph.facebook.com/me?fields=id,email,first_name,last_name&access_token=` +
            encodeURIComponent(accessToken);
        const meRes = await fetchFn(meUrl);
        const me = await meRes.json();
        if (me.error) {
            return res.status(401).json({ message: me.error.message || "Facebook profile error" });
        }
        const fbId = String(me.id);
        let emailNorm = normalizeEmail(me.email || "");
        if (!emailNorm) {
            emailNorm = normalizeEmail(`fb_${fbId}@oauth.egyptia.local`);
        }
        const firstName = String(me.first_name || "Facebook").slice(0, 80);
        const lastName = String(me.last_name || "User").slice(0, 80);

        let user = await User.findOne({ authProvider: "facebook", authProviderId: fbId });
        if (!user && me.email) {
            user = await findUserByEmail(me.email);
        }
        if (!user) {
            user = await findUserByEmail(emailNorm);
        }
        if (user) {
            if (user.authProvider === "google") {
                return res.status(409).json({
                    message: "This email is registered with Google. Use Google sign-in.",
                });
            }
            if (user.authProvider === "local" && user.password && emailNorm === user.email) {
                return res.status(409).json({
                    message:
                        "An account with this email already exists with a password. Sign in with email and password.",
                });
            }
            user.authProvider = "facebook";
            user.authProviderId = fbId;
            user.email = emailNorm;
            user.firstName = firstName || user.firstName;
            user.lastName = lastName || user.lastName;
            await user.save();
            return issueAuthResponse(user, res);
        }

        const reserved = normalizeEmail(process.env.ADMIN_EMAIL || "");
        if (reserved && emailNorm === reserved) {
            return res.status(400).json({ message: "This email is reserved for the administrator account." });
        }

        user = new User({
            firstName,
            lastName,
            email: emailNorm,
            password: "",
            authProvider: "facebook",
            authProviderId: fbId,
            role: "user",
        });
        await user.save();
        return issueAuthResponse(user, res);
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

export { register, login, registerAdmin, googleAuth, facebookAuth };