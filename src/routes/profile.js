const express = require("express");
const { adminAuth } = require("../middlewares/auth");
const profileRouter = express.Router();
const {validatePofileEditData} = require("../utils/signupValidator")
const bcrypt = require("bcrypt");


// get profile api

profileRouter.get("/profile/view",adminAuth, async (req, res) => {
  try {
  const user = req.user;
    res.send("logged in user is : " + user); // sending response back to user
  } catch (err) {
    res.status(400).send("ERROR:" + err.message);
  }
});

profileRouter.patch("/profile/edit",adminAuth, async (req, res) => {
  try {
   // validate the body.req
   if(!validatePofileEditData(req)){
    throw new Error ("Edit is not allowed for one of these fields")
   }
   loggedinUser = req.user // this we are getting from adminAuth , as we are attaching req.user there 
   Object.keys(req.body).forEach((k)=>(loggedinUser[k]=req.body[k]))
   await loggedinUser.save();     // updated data saving in db 
   res.json({
    message : `${loggedinUser.firstName} , your profile is updated `,
    data : loggedinUser
   })

  } catch (err) {
    res.status(400).send("ERROR:" + err.message);
  }
});


profileRouter.patch("/profile/password",adminAuth,async(req,res)=>{
    user =req.user;  // this is coming from adminAuth middleware
    const {newPassword,currentPassword} = req.body; 
    pwInDb = user.passWord
console.log("req.body is ",req.body)
    console.log("pwInDb",pwInDb)
     console.log("pwInDb",currentPassword)
    const matchPw = await user.verifypassword(currentPassword)
   

    if(!matchPw){
        throw new Error("current pw is wrong !")
    }
    console.log("matchPw :",matchPw)
    const PwHash = await bcrypt.hash(newPassword, 10);
    user.passWord = PwHash;
    await user.save() 
    console.log("user is ", user)
    res.send("password was changes successfully !")
})

module.exports = {profileRouter}