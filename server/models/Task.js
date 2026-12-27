const mongoose=require('mongoose');

const taskSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true
    },
    description:{
        type:String,
        default:"",
        trim:true
    },
    column:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Column",
        required:true
    },
    board:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Board',
        required:true
    },
    order:{
        type:Number,
        required:true,
        min:0,
        default:0
    },
    completed: {
        type: Boolean,
        default: false
    },
    completedAt: {
        type: Date,
        default: null
    }
},{timestamps:true});

const taskModel=mongoose.model('Task',taskSchema);

module.exports=taskModel;
