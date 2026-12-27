function handleError(res,error){
    console.error(error);
    if (res.headersSent) return;
    if(error.name === "CastError" ) return res.status(400).json({
        error:"Invalid id"
    })
    if( error.name==="ValidationError") return res.status(400).json({
        error:"Invalid input"
    })
    return res.status(500).json({
        error:"Something went wrong"
    })
}
module.exports={handleError};