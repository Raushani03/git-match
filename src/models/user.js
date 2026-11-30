const mongoose = require('mongoose')
const validator = require('validator')
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
// if we are writting unique : true, mongodb automatically creats a index for that field , or else we need to add index :true
const userSchema = new mongoose.Schema({
    firstName : {
        type : String,
        required : true,
        minLength : 3
    },
    lastName : {
        type : String,
        minLength : 3
    },
    emailId : {
        type : String ,
        required : true,
        unique : true, // after adding this if still taking duplicate value , we can add index manually in mongodb compass 
        lowercase : true ,
        trim : true ,
        validator (value){
            if (!validator.isEmail(value)){
                throw new Error ("email is not valid "+value)
            }
        }
    },
    passWord : {
        type : String ,
        required : true,
        minLength : 4,
         validator (value){
            if (!validator.isStrongPassword(value)){
                throw new Error ("enter a strong pw "+value)
            }
        }
    },
    age : {
        type : Number,
        min :18 
    },
    gender : {
        type : String ,
        // enum :{
        //  values : ["male","female","others"],
        //  message : `{VALUE} is not valid gender type`
        // },
        validate(value) {     // this validate function will run before insertion into db .
                                //by default  this validate function only run on 1st insertion of data not on update. 
                                // to enable it for all the update we need to paas "runValidator = true" from update function "findByIdAndUpdate"
             if (!["male","female","others"].includes(value)) {
                throw new Error ("Gender Data is not valid")
                
             }
        }
    },
    photoUrl : {
        type : String,
        default : "https://hostalitecloud.com/crb/wp-content/uploads/2025/10/dummy-user-male.jpg" ,
          validator (value){
            if (!validator.isURL(value)){
                throw new Error ("photo url is not valid "+value)
            }
        } 
    },
    about : {
        type : String,
        default : "this is default value of about"
    },
    skills : {
        type : [String]
    }

},{
    timestamps : true   // this will add updated at and created at with each doc 
}
);

userSchema.index({toUserId:1,fromUserId :1}) // as we are searching using touserid and fromuser id in "/send/:status/:toUserId" api , to make search fast we are adding compond index here .

userSchema.methods.getJWT = async function(){
const user = this ;

const token = jwt.sign({ id: user._id }, "secerteKey@134", {expiresIn : '7d'}); 
return token 

}

userSchema.methods.verifypassword = async function(passwordenteredbyuser){
    const user = this 
    const hashedpw = user.passWord // password in db for user 

    const ispasswordvalid = await bcrypt.compare(passwordenteredbyuser, hashedpw);

    return ispasswordvalid
}
const User = mongoose.model('USER',userSchema)  // variable always start with unppercase (User) , but the 1st argunent of mongoose.model can be anything ,whatever we write here mongoose converts it to lowercase and pluralizes it (ex- users) , Mongoose uses this model name to determine the MongoDB collection name.

module.exports = User

// module.exports = mongoose.model('User',userSchema) 
