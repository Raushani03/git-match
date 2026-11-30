const mongoose = require('mongoose')


const connectionRequestSchema = new mongoose.Schema({
    toUserId : {
        type :mongoose.Schema.Types.ObjectId,
        require : true ,
        ref : "USER" 
    },
     fromUserId : {
        type :mongoose.Schema.Types.ObjectId,
        require : true ,
        ref : "USER"              // reference to user collection 
    },
    status : {
        type : String ,
        enum :{
            values : ["ignored","interested","rejected","accepted"],
            message : `{VALUE} is not valid`
        }
    }
},
{timestamps : true}
)





 connectionRequestSchema.pre("save",async function(){   // this is like a middleware , which will get called before SAVE into db , we can add any validation here , this is another way of validation 
    const ConnectionRequest = this 
if( ConnectionRequest.toUserId.equals(ConnectionRequest.fromUserId) ){
    throw new Error("Invalid connectin Request !")
}

 })

const ConnectionRequest = mongoose.model("connectionRequest",connectionRequestSchema)

module.exports = ConnectionRequest