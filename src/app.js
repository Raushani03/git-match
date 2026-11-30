const express = require("express");
const app = express();
const connectDB = require("./config/database");
const User = require("./models/user");
const cookiesParser = require("cookie-parser");
const port = 3000;
app.use(express.json()); // parses incoming HTTP requests with JSON payloads and populates the parsed data onto req.body
app.use(cookiesParser()); // Parse Cookie header and populate req.cookies with an object keyed by the cookie names
const {authRouter }= require("./routes/auth")
const {profileRouter} = require("./routes/profile")
const {requestRouter} = require("./routes/connectionrequest")
const {userRouter} = require("./routes/user")




app.use("/",authRouter);
app.use("/",profileRouter);
app.use("/",requestRouter);
app.use("/",userRouter)



//get data by emailid
app.get("/getdatabyid", async (req, res) => {
  const useremailid = req.body.emailId;
  try {
    const user = await User.findOne({ emailId: useremailid });
    if (!user) {
      res.status(404).send("user not found");
    } else {
      res.send(user);
    }
  } catch (err) {
    res.status(400).send("spmehting went wrong!");
  }
});
// delete user from db
app.delete("/user", async (req, res) => {
  const userId = req.body.userId; // sending this userid from postman body
  try {
    const usertobedeleted = await User.findByIdAndDelete(userId);
    if (!usertobedeleted) {
      res.staus(404).send("user not found");
    } else {
      res.send("user deleted successfully");
    }
  } catch {
    res.status(400).send("somthing went wrong");
  }
});

// get all data data from db
app.get("/feed", async (req, res) => {
  try {
    const data = await User.find({});
    res.send(data);
    console.log("data got fron db", data);
  } catch (err) {
    res.status(400).send("spmehting went wrong!");
  }
});

// update user data
app.patch("/user/:userId", async (req, res) => {
  const data = req.body; // sending this data from postman body
  const userId = req.params?.userId;
  console.log("data is here", data);

  try {
    const Allowed_updates = [
      "photoUrl",
      "gender",
      "skills",
      "about",
      "emailId",
    ];
    const isupdateallowed = Object.keys(data).every((k) => {
      return Allowed_updates.includes(k);
    });
    console.log("isupdateallowed", isupdateallowed);
    if (data.skills?.length > 10) {
      throw new Error("skills can not be more than 10");
    }

    if (!isupdateallowed) {
      throw new Error("update not allowed ");
    }

    const usertobeupdated = await User.findByIdAndUpdate(userId, data, {
      runValidators: true,
      returnDocument: "after",
    });
    console.log("usertobeupdated is: ", usertobeupdated);
    res.send("user updated successfully");
  } catch (err) {
    res.status(400).send("somehting went wrong!" + err.message);
  }
});

connectDB()
  .then(() => {
    console.log("data base connection was stablished");
    app.listen(port, () => {
      console.log("server is listing on port : ", port);
    });
  })
  .catch((err) => {
    console.error("Data base can not be connected !!");
  });
