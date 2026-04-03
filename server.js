const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

// ✅ create app FIRST
const app = express();

app.use(express.json());

// ✅ import routes AFTER app creation
const recordRoutes = require("./routes/recordRoutes");

// ✅ use routes AFTER app is created
app.use("/api/records", recordRoutes);

// test route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// connect DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));