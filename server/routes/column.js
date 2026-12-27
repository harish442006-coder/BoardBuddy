const express=require('express');
const router=express.Router({mergeParams:true});
const Column=require('../models/Column');
const Task=require('../models/Task');

const auth=require('../middleware/auth');
const {identifyBoardOwner}=require('../utils/boardAccess');

router.use(auth);

router.post('/',async (req,res)=>{
   try{
    const boardId=req.params.boardId;
    const board=await identifyBoardOwner(boardId,req.user.id,res);
    if (!board) return;
    const {title}=req.body;
    if(!title || !title.trim()) return res.status(400).json({
        error:"title is required"
    })
    const last = await Column.findOne({ board: boardId }).sort({ order: -1 });
    const order = last ? last.order + 1 : 0;
    const column=await Column.create({
        title,board:boardId,order
    });
    return res.status(201).json({
        message:"Column created Successfully",
        info:column
    })
   }catch(error){
    if (error.code === 11000) {
    return res.status(409).json({ error: "Column with this title already exists" });
    }
    res.status(500).json({
        message:"Server Error",
        error:error.message
    })
   }
})

router.get('/',async (req,res)=>{
    try{
        const boardId=req.params.boardId;
        const board=await identifyBoardOwner(boardId,req.user.id,res);
        if (!board) return;
        const columns=await Column.find({board:boardId}).sort({order:-1});
        return res.status(200).json({
            success:true,
            columns:columns
        })
    }catch(error){
        res.status(500).json({
            message:"Server Error",
            error:error.message
        })
    }
})

router.put('/:columnId',async (req,res)=>{
    try {
        const boardId=req.params.boardId;
        const columnId=req.params.columnId;
        const {title}=req.body;
       
        if (!title || !title.trim()) return res.status(400).json({ error: "Title is required" });
        const board=await identifyBoardOwner(boardId,req.user.id,res);
        if (!board) return;
        const column=await Column.findById(columnId);
        if(!column) return res.status(404).json({
            error:"column not found"
        })
        if(column.board.toString()!==boardId) return res.status(403).json({
            error:"Unable to modify the column"
        })
        column.title=title;
        await column.save();
        return res.status(200).json({
            success:true,
            message:"Title modified successfully"
        })
    } catch (error) {
        if (error.code === 11000) {
        return res.status(409).json({ error: "Column with this title already exists" });
        }
        res.status(500).json({
            message:"Server Error",
            error:error.message
        })
    }
})
router.delete('/:columnId',async (req,res)=>{
    try {
        const boardId=req.params.boardId;
        const columnId=req.params.columnId;
        
        const board=await identifyBoardOwner(boardId,req.user.id,res);
        if (!board) return;
        const column=await Column.findById(columnId);
        if(!column) return res.status(404).json({
            error:"column not found"
        })
        if(column.board.toString()!==boardId) return res.status(403).json({
            error:"Unable to delete the column"
        })
        await Task.deleteMany({column:column._id});
        await column.deleteOne();
        return res.status(200).json({
            success:true,
            message:"Column deleted successfully"
        })
    } catch (error) {
        res.status(500).json({
            message:"Server Error",
            error:error.message
        })
    }
})


module.exports=router;