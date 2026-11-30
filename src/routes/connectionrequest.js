const express = require("express");
const { adminAuth } = require("../middlewares/auth");
const requestRouter = express.Router();
const ConnectionRequest = require("../models/connectionRequest")
const User = require("../models/user")



// send connection request api 

requestRouter.post("/sendconnection",adminAuth, async (req,res)=>{
    try{
      const user = req.user
      res.send("connection request sent by : " +user.firstName)
    }catch(err){
      res.status(400).send("ERROR:" + err.message);  
    }
})

// send connection request api either interested or ignored 
requestRouter.post("/request/send/:status/:toUserId",adminAuth, async (req,res)=>{
try{

    const Requestsender = req.user._id 
const RequestreceiverId = req.params.toUserId
console.log("request:", Requestsender,RequestreceiverId,req.params.status)
const status = req.params.status
const allowedStatus = ["interested","ignored"]
//only allow ["interested","ignored"] status 
if(! allowedStatus.includes(status)){
    throw new Error("This status is not Allowed")
}
// check if connection request already exists 
const checkexistingrequest = await ConnectionRequest.findOne({$or: [ {toUserId:RequestreceiverId,fromUserId:Requestsender},{toUserId:Requestsender,fromUserId:RequestreceiverId}]})
if (checkexistingrequest){
    throw new Error("connection request already exists !")
}
// dont allow user to send connection request to their self  ,,,, this validation we are doing from ConnectionRequest.pre , that is another of validation . just for knowladge
// if(Requestsender ==RequestreceiverId ){
//     throw new Error("Invalid connectin Request !")
// }
// check if touser exists 
const toUser = await User.findOne({_id : RequestreceiverId})
if (!toUser){
    throw new Error ("This user does not exist , please send request to valid user !")
}

const connectionRequest = new ConnectionRequest ({
    toUserId : RequestreceiverId,
    fromUserId : Requestsender,
    status : status
})
const data = await connectionRequest.save();
res.json({
    message : "connection request was sent Successfully ! ",
    data
})
}catch (err){
   res.status(400).send("ERROR:" + err.message);  
}
})
// review the request and either accept or reject it
requestRouter.post ("/request/review/:status/:requestId", adminAuth, async(req,res)=>{
// this is api for "accepting" or "rejecting" the reuests , so the ConnectionRequest  collection already has the entry with "interested" status
// here we just need to find the correct connectionrequest from db and validate things and change the status 
// validations :
 // 1. reuestId should exist in db (that is ConnectionRequest's _id)
 // 2. status of this ConnectionRequest should be "interested" the only we can allow touser to either "accept" or "reject" the request
 // 3. touser (who is going to accept or reject shoul be logged in )
 // 4. request.parems.status must be either "accepted" or "rejected"

try{
const loggedinUserId = req.user._id
const alowedStatus = ["rejected","accepted"]
const {status , requestId} = req.params
if(!alowedStatus.includes(status)){   // 4
    throw new Error ("this status type is not allowed !")
}
const conneectionRequestFromDb = await ConnectionRequest.findOne
({_id :requestId,      // 1 
    toUserId :loggedinUserId, // 3
     status: "interested"   // 2
    })
if (!conneectionRequestFromDb){
    throw new Error ("Connection Request Not Found !")
}

const requestSender = await User.findOne({_id: conneectionRequestFromDb.fromUserId})
const requestSenderName = requestSender.firstName
conneectionRequestFromDb.status = status 
const data = await conneectionRequestFromDb.save();
res.json({
    message : `you have ${status} the Request from ${requestSenderName}`,
    data
})

}catch (err){
    res.status(400).send("ERROR:"+ err.message)
}
})





module.exports= {requestRouter}
