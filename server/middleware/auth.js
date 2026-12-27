const jwt=require("jsonwebtoken")

const checkCrediantials=(req,res,next)=>{
    const token=req.cookies?.token;

    if(!token) return res.status(401).json({error:"Login is required"});
    try {
        const decoded_user=jwt.verify(token,process.env.JWT_SECRET);
        req.user={id:decoded_user.userId};
        next();
    } catch (error) {
        return res.status(401).json({error:"Invalid or Expired token"});
    }
}

module.exports=checkCrediantials;