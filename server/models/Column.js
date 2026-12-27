const mongoose=require("mongoose");

const columnSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true
    },
    board:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'Board'
    },
    order:{
        type:Number,
        required:true,
        min:0,
        default:0
    }
},{timestamps:true});
columnSchema.index({ board: 1, title: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
const columnModel=mongoose.model('Column',columnSchema);

module.exports=columnModel;