import express from 'express';
import mongoose from 'mongoose';
import Post from './models/post.js';
import cors from "cors";
import Comment from './models/comment.js';
import User from './models/user.js';

import dotenv from 'dotenv';
dotenv.config();
const app = express();
const allowedOrigins = process.env.FRONTEND_URL 
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
  : ["http://localhost:5173"];

console.log("Allowed Origins:", allowedOrigins); // Debug log

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
  allowedHeaders: ["Content-Type"]
}));

const dbUrl = process.env.MONGODB_URL;
if (!dbUrl) {
  console.error("MONGODB_URL is not defined in environment variables");
  process.exit(1);
}
app.use(express.json());
const PORT = process.env.PORT || 3001;
mongoose.connect(dbUrl, {
  retryWrites: true,
  w: 'majority'
})
  .then((result) => {
    app.listen(PORT,()=>{
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });


app.use(express.urlencoded({ extended: true }));

// the original post and get methods using mongoose

app.post('/add-post', (req,res)=>{
  const post = new Post(req.body);

  post.save()
    .then((result)=>{
      res.send(result);
    })
    .catch((error)=>{
      console.error("Error saving post:", error);
      res.status(500).send("Error saving post");
    });
});


app.get('/all-posts', (req,res)=>{
  Post.find()
    .then((result)=>{
      res.send(result);
    })
    .catch((error)=>{
      console.error("Error fetching posts:", error);
      res.status(500).send("Error fetching posts");
    });
});


app.get("/blogs/user/:userName", async (req, res) => {
  try {
    const rawUserName = req.params.userName; 
    const decodedUserName = decodeURIComponent(rawUserName).trim();

    console.log("Fetching blogs for user:", decodedUserName);

    const blogs = await Post.find({ blogUserName: decodedUserName }).sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/blogs/user/comments/:userName", async (req, res) => {
  try {
    const rawUserName = req.params.userName; 
    const decodedUserName = decodeURIComponent(rawUserName).trim();

    console.log("Fetching comments for user:", decodedUserName);

    const comments = await Comment.find({ userName: decodedUserName }).sort({ createdAt: -1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get a single blog with comments
app.get("/blogs/:id", async (req, res) => {
  try {
    const blog = await Post.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    const comments = await Comment.find({ blogId: blog._id }).sort({ createdAt: -1 });
    res.json({ blog, comments });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



// ✅ Add comment to a blog
app.post("/blogs/:id/comments", async (req, res) => {
  try {
    const blog = await Post.findById(req.params.id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    const comment = new Comment({
      blogId: blog._id,
      userName: req.body.userName,
      userPic: req.body.userPic,
      text: req.body.text
    });

    await comment.save();
    res.status(201).json(comment);
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(400).json({ error: error.message });
  }
});




app.get('/post/:id', (req,res)=>{
  const postId = req.params.id;
  Post.findById(postId)
    .then((result)=>{
      res.send(result);
    })
    .catch((error)=>{
      console.error("Error fetching post:", error);
      res.status(500).send("Error fetching post");
    });
});


app.put('/post/:id', (req,res)=>{
  const postId = req.params.id;
  Post.findByIdAndUpdate(postId, req.body, { new: true })
    .then((result)=>{
      res.send(result);
    })
    .catch((error)=>{
      console.error("Error updating post:", error);
      res.status(500).send("Error updating post");
    });
});


app.delete('/post/:id', (req,res)=>{
  const postId = req.params.id;
  Post.findByIdAndDelete(postId)
    .then((result)=>{
      res.send(result);
    })
    .catch((error)=>{
      console.error("Error deleting post:", error);
      res.status(500).send("Error deleting post");
    });
});





// app.post('/add-post', (req,res)=>{
//   const post = new Post(req.body);

//   post.save()
//     .then((result)=>{
//       res.send(result);
//     })
//     .catch((error)=>{
//       console.error("Error saving post:", error);
//       res.status(500).send("Error saving post");
//     });
// });
app.post('/add-user', (req,res)=>{
  const user = new User(req.body);
  user.save()
    .then((result)=>{
      res.send(result);
    })
    .catch((error)=>{
      console.error("Error saving user:", error);
      res.status(500).send("Error saving user");
    });
});


app.delete('/delete-user/:id', (req,res)=>{
  const userId = req.params.id;
  User.findByIdAndDelete(userId)
    .then((result)=>{
      res.send(result);
    })
    .catch((error)=>{
      console.error("Error deleting user:", error);
      res.status(500).send("Error deleting user");
    });
});


app.post('/login-user', (req,res)=>{
  const { email, password } = req.body;
  User.findOne({ email: email, password: password })
    .then((user)=>{
      if(user){
        res.status(200).send(user);
      } else {
        res.status(401).send("Invalid credentials");
      }
    })
    .catch((error)=>{
      console.error("Error during login:", error);
      res.status(500).send("Internal Server Error");
    });
});


app.get('/user-data/:email', (req,res)=>{
  const rawEmail = req.params.email; 
  const decodedEmail = decodeURIComponent(rawEmail).trim();

  User.findOne({ email: decodedEmail })
    .then((user)=>{
      if(user){
        res.status(200).send(user);
      } else {
        res.status(404).send("User not found");
      }
    })
    .catch((error)=>{
      console.error("Error fetching user data:", error);
      res.status(500).send("Internal Server Error");
    });
});

app.put('/update-user/:email', (req,res)=>{
  const rawEmail = req.params.email; 
  const decodedEmail = decodeURIComponent(rawEmail).trim();

  User.findOneAndUpdate({ email: decodedEmail }, req.body, { new: true })
    .then((user)=>{
      if(user){
        res.status(200).send(user);
      } else {
        res.status(404).send("User not found");
      }
    })
    .catch((error)=>{
      console.error("Error updating user data:", error);
      res.status(500).send("Internal Server Error");
    });
});
