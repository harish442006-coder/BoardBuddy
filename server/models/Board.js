const mongoose=require('mongoose');

const boardSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'User'
    }
},{timestamps:true});

boardSchema.index(
  { owner: 1, title: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

const boardModel=mongoose.model("Board",boardSchema);

module.exports=boardModel;