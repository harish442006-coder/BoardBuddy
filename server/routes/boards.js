const express=require("express");
const router=express.Router();
const auth=require('../middleware/auth');
const Board=require('../models/Board');
const Column=require('../models/Column');
const Task=require('../models/Task');
const mongoose=require('mongoose');

router.post('/',auth,async (req,res)=>{
    try{
        const owner=req.user.id;
        const {title}=req.body;
        if (!title || !title.trim()) return res.status(400).json({ error: "Title is required" });
        const board=await Board.create({
            title,owner
        });

        return res.status(201).json({
            success:true,
            message:"Board Created Successfully",
            info:board
        })
    }catch(error){
        if (error.code === 11000) {
        return res.status(409).json({ error: "Board with this title already exists" });
        }
        res.status(500).json({
            message:"Server Error",
            error:error.message
        })
    }
})

router.get('/',auth,async (req,res)=>{
    try{
        const boards=await Board.find({
            owner:req.user.id
        }).sort({createdAt:-1});
        return res.status(200).json({
            success:true,
            board:boards
        })
    }catch(error){
        res.status(500).json({
            message:"Server Error",
            error:error.message
        })
    }
})

router.put('/:id',auth,async (req,res)=>{
   try{
     const boardId=req.params.id;
     if(!mongoose.isValidObjectId(boardId))  return res.status(400).json({ error: "Invalid id format" });
    const board=await Board.findById(boardId);

    if (!board) return res.status(404).json({ error: "Board not found" });

    const userId=req.user.id;
    if(userId !== board.owner.toString()) return res.status(403).json({
        error:"Board not owned by the user"
    })
    
    const {title}=req.body;
    if (!title || !title.trim()) return res.status(400).json({ error: "Title is required" });
    board.title=title;
    await board.save();
    return res.status(200).json({
        success:true,
        message:"Title modified successfully"
    }
    )
   }catch(error){
    if (error.code === 11000) {
    return res.status(409).json({ error: "Board with this title already exists" });
    }
     res.status(500).json({
        message:"Server Error",
        error:error.message
     })
   }
})
router.delete('/:id',auth,async (req,res)=>{
   try{
     const boardId=req.params.id;
     if(!mongoose.isValidObjectId(boardId))  return res.status(400).json({ error: "Invalid id format" });
    const board=await Board.findById(boardId);
    if (!board) return res.status(404).json({ error: "Board not found" });

    const userId=req.user.id;
    if(userId!==board.owner.toString()) return res.status(403).json({
        error:"Board not owned by the user"
    })
    await Task.deleteMany({board:board._id});
    await Column.deleteMany({board:board._id});
    await board.deleteOne();
    return res.status(200).json({
        success:true,
        message:"Board deleted successfully"
    }
    )
   }catch(error){
     res.status(500).json({
        message:"Server Error",
        error:error.message
     })
   }
})



module.exports=router;