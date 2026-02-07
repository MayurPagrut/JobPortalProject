import "./config/env.js";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import cors from "cors";
const app=express();
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/",(req,res)=>{
    res.send("server is ready");
});

app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({ message: "JWT works", user: req.user });
});



const port=process.env.PORT || 3000;
app.listen(port,()=>{
    console.log(`server is running at http://localhost:${port}`);
});
