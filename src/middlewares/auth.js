const jwt = require('jsonwebtoken')
const User = require("../models/user")

const adminAuth = async(req,res,next)=>{
  try{  const {token} = req.cookies;
    console.log("token is",token)
    const decodeToken =  jwt.verify(token,"secerteKey@134") // it will return an object containg whatever we hidded in jwt.sign in our case its user id
    if (!token){
        throw new Error ("Token not found !")
    }
    const userId = decodeToken.id;  //getting user id from token
    const user = await User.findById(userId)   // finding user with this user id
    if (!user){
        throw new Error ("user not presnt")
    }
    req.user = user  // setting the user into req so that next handler can get the user info directly from req.user
   next ();}
   catch(err){
    res.status(400).send("ERROR :" + err.message)
   }
}

module.exports = {adminAuth};