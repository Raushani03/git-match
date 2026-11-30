const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { signupValidator } = require("../utils/signupValidator");

const authRouter = express.Router();
//add new user to database
authRouter.post("/signUp", async (req, res) => {
  console.log("Signup API hit!");
  try {
    const { firstName, lastName, emailId, passWord } = req.body;
    // validation of data
    console.log("Before validation");
    signupValidator(req);
    console.log("after validation");
    // encrypt the data
    const PwHash = await bcrypt.hash(passWord, 10);
    console.log("hash :", PwHash);

    //    const user = new User ({     // created new instance of the User modal and passed the data into it
    //     firstName: 'Rama',
    //     lastName : 'shree',
    //     emailId : 'vniwenvp@meo.com',
    //     passWord : 'cmkwlnw'
    //    })

    const user = new User({
      firstName: firstName,
      lastName: lastName,
      emailId: emailId,
      passWord: PwHash,
    });
    await user.save(); // here the new document is getting collected into the DB 
    res.send("user added successfully !");
  } catch (err) {
    res.status(400).send("ERROR:" + err.message);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { emailId, passWord } = req.body;
    const findUserinDb = await User.findOne({ emailId: emailId });
    console.log("findUserinDb", findUserinDb);
    if (!findUserinDb) {
      throw new Error("invalid cred , please enter correct email/password");
    }
    // const matchPw = await bcrypt.compare(passWord, findUserinDb.passWord); // decrypting the pw and checking

    const matchPw = await findUserinDb.verifypassword(passWord)  // // we have created userschema methodes that can be drectly use by user instence 
    console.log("matchpw", matchPw);
    if (!matchPw) {
      throw new Error("invalid cred , please enter correct email/password");
    }
    // const token = jwt.sign({ id: findUserinDb._id }, "secerteKey@134", {expiresIn : '7d'}); // cretaing token using jwt , hiding userid inside it and sending back to user
    
    const token = await findUserinDb.getJWT(); // we have created userschema methodes that can be drectly use by user instence 
    
    res.cookie("token", token,  {httpOnly: true,                         // adding token to the cookie 
   expires: new Date(Date.now() + 8*3600000) });
    res.send("signed up successfully !");
  } catch (err) {
    res.status(400).send("ERROR:" + err.message);
  }
});


authRouter.post("/logout",async (req,res)=>{
     res.clearCookie("token")
   res.send("user logged out !")
})

module.exports =  {authRouter};