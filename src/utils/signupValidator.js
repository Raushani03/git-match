const Validator = require("validator")



const signupValidator = (req)=>{
const {firstName, lastName, emailId, passWord} = req.body
console.log("welcom")
if (!firstName || !lastName){
    throw new Error("Names are not valid ")
}
else if (firstName.length <3){
    throw new Error ("name is not valid")
}
else if (!Validator.isEmail(emailId)){
    throw new Error ("email is not vaild") 
}
else if (!Validator.isStrongPassword(passWord)){
    throw new Error ("password is not vaild") 
}
}


const validatePofileEditData = (req) =>{
 const allowed_edit = ["firstName","lastName","emailId","gender","photoUrl","about","skills"]


 const isdatavalidated = Object.keys(req.body).every((key)=>(allowed_edit.includes(key)))
 console.log("isdatavalidated ",isdatavalidated )
return isdatavalidated ;
}
module.exports = {signupValidator, validatePofileEditData}