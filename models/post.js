import mongoose from 'mongoose';
// const { Schema } = mongoose;
const postSchema = new mongoose.Schema({
  blogUserName: { type: String, required: true },
  blogUserPic: { type: String, required: true },
  title: { type: String, required: true },
  imageUrl: {type:String},
  content: { type: String, required: true },
  tags: { type: [String], default: [] },
},{timestamps:true});

const Post = mongoose.model('Post', postSchema);
export default Post;
