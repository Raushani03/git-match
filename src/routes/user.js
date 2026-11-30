const express = require("express")
const { adminAuth } = require("../middlewares/auth")
const ConnectionRequest = require("../models/connectionRequest")
const User = require("../models/user")


const userRouter = express.Router()
const USR_SAFE_DATA = "firstName lastName age photoUrl gender about skills"
// get all the received request 
userRouter.get("/user/requests/receive",adminAuth, async (req,res)=>{
try {
    loggedinUserId = req.user._id 
const connectionRequest =  await ConnectionRequest.find({toUserId:loggedinUserId, status : "interested"}).populate("fromUserId" , USR_SAFE_DATA )  // finding my all connnection requests 
res.json({
    message :"Data fetched successfully",
    data : connectionRequest
})
}
catch (err) {
    res.status(400).send("ERROR :"+ err.message)
}
})

userRouter.get("/user/connection", adminAuth,async (req,res)=>{
    try{
const loggedinUserId = req.user._id
const connectionInfo = await ConnectionRequest.find({$or:[{toUserId:loggedinUserId},{fromUserId:loggedinUserId}],status : "accepted"},)
.populate("fromUserId", USR_SAFE_DATA )
.populate("toUserId",USR_SAFE_DATA ) // i would want to see toUserId info incase where i have sent the request and other has accepted it 

console.log("connectionInfo ", connectionInfo )
const data = connectionInfo.map( (row)=>{
    if(row.fromUserId.equals(loggedinUserId)){
        return row.toUserId    // i would want to see toUserId info incase where i have sent the request and other has accepted it 
    }
    return row.fromUserId}) // as we want info about the fromUserId incase where i have sent request and others have accepted

res.json({
    message : "fetched all the connections",
    data : data
})
    }
    catch (err) {
        res.status(400).send("ERROR :" + err.message)
    }
})

userRouter.get("/user/feed",adminAuth, async (req,res)=>{
   // whom user should see on their feed to right or left swipe 
    // validations 
   // user should not see their profile on feed 
   //user should not see people whom they have sent or received the connection request already .
   
    try{
     const loggedinUserId = req.user._id

     let page = parseInt(req.query.page) || 1;        //for pagination - means user should see only 10 users in their feed at once on page 1 
     let limit = parseInt(req.query.limit) || 10;      // for pagination
     limit = limit>50 ? 50 :limit ;                 // for pagination- if someone passes limit mre than 50 it can fetch only 50 max not more than that
     let skip = (page-1)*limit ;                    // for pagination - skip calculation , so for next page from where it should start like an offset 
     
    const connectionRequest = await ConnectionRequest.find({$or : [{toUserId:loggedinUserId},{fromUserId:loggedinUserId}]}).select("toUserId fromUserId") // getting all the connection which is either sent or recevived by me so that i can exclude it from feed 
   
   console.log("connectionRequest : ",connectionRequest)
    const hideUserFromFeed = new Set()    // set to avoid duplicates values 
     connectionRequest.forEach((req)=>{     
        hideUserFromFeed.add(req.toUserId.toString())
        hideUserFromFeed.add(req.fromUserId.toString()) // toStiring to convert object type to string 
     })
console.log("hideUserFromFeed", hideUserFromFeed)

    const feedUsers = await User.find({        // now finding all the Users who should be there on my feed 
    $and : 
        [
            {_id : {$nin : Array.from(hideUserFromFeed)}},     // excluding users who should not appear on my feed 
            {_id : {$ne :loggedinUserId}}                      // excluding my profile as well to be apear on my feed 
        ]})
        .select(USR_SAFE_DATA).skip(skip).limit(limit);                    // showing only safe info not pw ,emailid and all 
                                                                    // for pagination - monogoose provides skip and limit function for pagination 
        res.json({message : " fetched all the feeds profile", data : feedUsers})
    }catch(err){
      res.status(400).send("ERROR :"+ err.message)
    }
})

module.exports = {userRouter}