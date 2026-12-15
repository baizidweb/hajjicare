import mongoose from "mongoose";
const mediaSchema=new mongoose.Schema({url:{type:String,required:true,trim:true},alt:{type:String,trim:true,maxlength:160,default:""},name:{type:String,trim:true,maxlength:120,default:""},mimeType:{type:String,trim:true,default:"image/remote"}},{timestamps:true});
const MediaAsset=mongoose.models.MediaAsset||mongoose.model("MediaAsset",mediaSchema);export default MediaAsset;
