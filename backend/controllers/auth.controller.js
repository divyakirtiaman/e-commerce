import User from '../models/user.model.js';
import { redis } from '../lib/redis.js';
import jwt from 'jsonwebtoken';
import express from 'express';

const genrateToken = (userId) => {
    const accessToken = jwt.sign(
        { userId },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        { userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

const storeRefreshToken = async (userId, refreshToken) => {
    await redis.set(`refreshToken:${userId}`, refreshToken, "EX", 7 * 24 * 60 * 60);
};

const setCookie = (res, accessToken, refreshToken) => {
    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
};


export const signup = async (req, res) => {
    const { email, password, name } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({ name, email, password });

        // Generate tokens
        const { accessToken, refreshToken } = genrateToken(user._id);
        await storeRefreshToken(user._id, refreshToken);

        // Set cookies
        setCookie(res, accessToken, refreshToken);

        return res.status(201).json({
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                
                role: user.role,
            },
            message: "User created successfully"
        });

    } catch (error) {
        console.log("Signup Error:", error);
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if(user && await user.comparePassword (password)){
            const { accessToken, refreshToken } = genrateToken(user._id);
            await storeRefreshToken(user._id, refreshToken);
            setCookie(res, accessToken, refreshToken);

            return res.json({
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                message: "Login successful"
            });
        }
        else{
            return res.status(401).json({ message: "Invalid email or password" });  
        }
        }catch (error) {
        console.log("Login Error:", error);
        res.status(500).json({ message: error.message });
    }       
};

export const logout = async (req, res) => {
    try{
        const refreshToken = req.cookies.refreshToken;
        if(refreshToken){
            const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
            await redis.del(`refreshToken:${decoded.userId}`);
        }
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
        res.json({ message: "Logged out successfully" });
    }catch(error){
        console.log("Logout Error:", error);
        res.status(500).json({ message: error.message });
    }
};

export const refreshToken = async (req, res) => {
    try{
        const refreshToken = req.cookies.refreshToken;
        if(!refreshToken){
            return res.status(401).json({ message: "No refresh token provided" });
        }
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        const storedRefreshToken = await redis.get(`refreshToken:${decoded.userId}`);
        
        if(storedRefreshToken !== refreshToken){
            return res.status(403).json({ message: "Invalid refresh token" });
        }
        const accessToken = jwt.sign({userId: decoded.userId}, process.env.ACCESS_TOKEN_SECRET, {expiresIn: "15m"});
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
            maxAge: 15 * 60 * 1000,
        });
        res.json({ message: "Access token refreshed" });
    }catch(error){
        console.log("Refresh Token Error:", error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }   

};


export const getProfile=async (req,res)=>{
    try{
        res.json(req.user);

    }catch(error){
        res.status(500).json({message:"Server error",error:error.message});

    }
};
