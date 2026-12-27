require("dotenv").config();
const User=require('../models/User');
const bcrypt=require('bcryptjs');
const express=require('express');
const jwt=require("jsonwebtoken");
const auth=require('../middleware/auth');
const { handleError } = require("../utils/handleError");

const router=express.Router();

router.post('/register',async (req,res)=>{
   try {
        const {name,email,password}=req.body;

        if(!name || !password || !email) return res.status(400).json({error:"all fields are required"});

        const exist=await User.findOne({email:email.toLowerCase().trim()});
        if(exist) return res.status(409).json({error:"Email already exist"});

        if (password.length < 6) {
        return res
            .status(400)
            .json({ error: "Password must be at least 6 characters long" });
        }
        const salt=10;
        const hashpass=await bcrypt.hash(password,salt);
        const user=await User.create({
            name,email,password:hashpass
        })
        return res.status(201).json({success:"user created successfully",
            user:{id:user._id,name:user.name,email:user.email}
        });
   } catch (err) {
        return handleError(res,err);
   }
})

router.post("/login",async (req,res)=>{
    try {
        const {email,password}=req.body
        if(!email || !password) return res.status(400).json({error:"All fields are required"});

        const user=await User.findOne({email:email.toLowerCase().trim()}).select("+password");
        if(!user) return res.status(401).json({error:"Invalid username or password"});

        const validUser=await bcrypt.compare(password,user.password);
        if(!validUser) return res.status(401).json({error:"Invalid username or password"})
        
        const payload={userId:user.id};
            
        const token=jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:'24h'});
        res.cookie('token',token,{
            httpOnly:true,
            sameSite:'lax',
            secure:process.env.NODE_ENV === "production",
            maxAge:24*60*60*1000
        });
        return res.status(200).json({
            success:"login successful",
            user:{id:user._id,name:user.name,email:user.email}
        });
    } catch (error) {
        return handleError(res,error)
    }
})

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.status(200).json({ user: { id: user._id, name: user.name, email: user.email } });
   } catch (error) {
    return handleError(res,error);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token",{
            httpOnly:true,
            sameSite:'lax',
            secure:process.env.NODE_ENV === "production"
        });
  return res.status(200).json({ success: "Logged out" });
});

module.exports=router;