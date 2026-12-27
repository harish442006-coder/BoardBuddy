const Board=require('../models/Board');
async function identifyBoardOwner(boardId,userId,res){
    const board=await Board.findById(boardId);
    if (!board) { res.status(404).json({ error: "Board not found" }); return null; }
    if (board.owner.toString() !== userId) { res.status(403).json({ error: "Board not owned by the user" }); return null; }
    return board;
}
module.exports={identifyBoardOwner}