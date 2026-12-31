const express=require('express');
const auth=require('../middleware/auth');
const Task=require('../models/Task');
const Column=require('../models/Column');
const {identifyBoardOwner}=require('../utils/boardAccess');
const { handleError } = require('../utils/handleError');

const router=express.Router({mergeParams:true});
router.use(auth);

router.post('/',async (req,res)=>{
    try {
        const {title,description,columnId}=req.body;
        const boardId=req.params.boardId;
        if(!title || !title.trim() || !columnId) return res.status(400).json({
            error:"Title and column id are Required"
        })
        const board=await identifyBoardOwner(boardId,req.user.id,res);
        if(!board) return;

        const column=await Column.findById(columnId);
        if(!column) return res.status(404).json({
            error:"Column not found"
        })
        if(board._id.toString()!==column.board.toString()) return res.status(403).json({
            error:"Column not belong to board"
        })
        const last = await Task.findOne({ column: columnId}).sort({ order: -1 });
        const order = last ? last.order + 1 : 0;
        const task=await Task.create({title,description,column:columnId,board:boardId,order});
        return res.status(201).json({
            success:true,
            task:task
        })
    } catch (error) {
        return handleError(res,error);
    }
})

router.get('/',async (req,res)=>{
    try {
        const boardId=req.params.boardId;
        const board=await identifyBoardOwner(boardId,req.user.id,res);
        if(!board) return;
        const tasks=await Task.find({board:boardId}).sort({order:1,createdAt: 1 });
        return res.status(200).json({
            success:true,
            tasks:tasks
        })
    } catch (error) {
        return handleError(res,error);
    }
})

router.put('/:taskId',async (req,res)=>{
    try {
         const {title,description}=req.body;
            const boardId=req.params.boardId;
            const taskId=req.params.taskId;
            
            const board=await identifyBoardOwner(boardId,req.user.id,res);
            if(!board) return;

            const task=await Task.findById(taskId);
            if(!task) return res.status(404).json({
                error:"Task not found"
            })
            if(task.board.toString()!==boardId) return res.status(403).json({
                error:"task cannot be modified"
            })
            if (title && title.trim()) task.title = title;
            if (description !== undefined) task.description = description;
            await task.save();
            return res.status(200).json({
                success:true,
                taskModified:task
            })
    } catch (error) {
        return handleError(res,error);
    }
})

router.put('/:taskId/move',async (req,res)=>{
    try {
         const {columnId,orderedIds}=req.body;
         if(!columnId) return res.status(400).json({
            error:"column id is required"
         })
            const boardId=req.params.boardId;
            const taskId=req.params.taskId;
            
            const board=await identifyBoardOwner(boardId,req.user.id,res);
            if(!board) return;

            const column=await Column.findById(columnId);
            if(!column) return res.status(404).json({
                error:"column not found"
            })

            const task=await Task.findById(taskId);
            if(!task) return res.status(404).json({
                error:"Task not found"
            })
            if(task.board.toString()!==boardId) return res.status(403).json({
                error:"task cannot be moved"
            })
            if(column.board.toString()!==boardId) return res.status(403).json({
                error:"column not belong to the same board"
            })
            if(orderedIds===undefined) {
                const last = await Task.findOne({ column: columnId}).sort({ order: -1 });
                const order = last ? last.order + 1 : 0;
                task.column=columnId;
                task.order=order;
                await task.save();
                return res.status(200).json({
                    success:true,
                    taskMoved:task
                })
            }
            if (!Array.isArray(orderedIds) || orderedIds.length === 0 || orderedIds.length > 500) {
            return res.status(400).json({ error: "orderedIds must be a non-empty list" });
            }

            const ids = orderedIds.map(String);

            if (!ids.includes(taskId)) {
            return res.status(400).json({ error: "orderedIds must include the moved task" });
            }
            if (new Set(ids).size !== ids.length) {
            return res.status(400).json({ error: "orderedIds has duplicates" });
            }

            const count = await Task.countDocuments({ _id: { $in: ids }, board: boardId });
            if (count !== ids.length) {
            return res.status(403).json({ error: "Some tasks do not belong to this board" });
            }

            await Task.bulkWrite(
            ids.map((id, index) => ({
                updateOne: {
                filter: { _id: id, board: boardId },
                update: { $set: { column: columnId, order: index } },
                },
            }))
            );

            return res.status(200).json({ success: true });
            
    } catch (error) {
        return handleError(res,error);
    }
})
router.put('/:taskId/complete',async (req,res)=>{
    try {
         const { completed } = req.body;
            if (typeof completed !== "boolean") return res.status(400).json({
                error: "completed must be true or false"
            });
            const boardId=req.params.boardId;
            const taskId=req.params.taskId;
            
            const board=await identifyBoardOwner(boardId,req.user.id,res);
            if(!board) return;

            const task=await Task.findById(taskId);
            if(!task) return res.status(404).json({
                error:"Task not found"
            })
            if(task.board.toString()!==boardId) return res.status(403).json({
                error:"task cannot be modified"
            })

            task.completed=completed;
            task.completedAt = completed ? new Date() : null;
            await task.save();
            return res.status(200).json({
                success:true,
                taskCompleted:task
            })
    } catch (error) {
        return handleError(res,error);
    }
})


router.delete('/completed',async (req,res)=>{
    try {
            const boardId=req.params.boardId;
            
            const board=await identifyBoardOwner(boardId,req.user.id,res);
            if(!board) return;
           
            const result=await Task.deleteMany({board:boardId,completed:true});
            return res.status(200).json({
                success:true,
                deletedTaskCount:result.deletedCount
            })
    } catch (error) {
        return handleError(res,error);
    }
})

router.delete('/:taskId',async (req,res)=>{
    try {
            const boardId=req.params.boardId;
            const taskId=req.params.taskId;
            
            const board=await identifyBoardOwner(boardId,req.user.id,res);
            if(!board) return;

            const task=await Task.findById(taskId);
            if(!task) return res.status(404).json({
                error:"Task not found"
            })
            if(task.board.toString()!==boardId) return res.status(403).json({
                error:"task cannot be deleted"
            })
           
            await task.deleteOne();
            return res.status(200).json({
                success:true,
                deletedTask:task
            })
    } catch (error) {
        return handleError(res,error);
    }
})

module.exports=router;