const mongoose = require('mongoose')
// to connect to cluster(mongodb+srv://raushanikumarirk3_db_user:Kb3yz2uANstJLoVL@namstenodemongo.epx2cl3.mongodb.net) -- and devTinder is name of db -  mongoose.connect return a promise 

const connectDB = async ()=>{
mongoose.connect('mongodb+srv://raushanikumarirk3_db_user:Kb3yz2uANstJLoVL@namstenodemongo.epx2cl3.mongodb.net/devTinder')
}


module.exports = connectDB;