const mongoose = require("mongoose");

mongoose.connect("")

const usersSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true},
  role: { type: String, enum : ["student", "teacher"]},
});

const classSchema = new mongoose.Schema({
className : {type : String, required : true},
teacherId : {ref : "user", type: mongoose.Types.ObjectId },
studentId : [{ref : "user", type: mongoose.Types.ObjectId}],
})

const attendenceSchema = new mongoose.Schema({
classId : {ref : "class" , type : mongoose.Types.ObjectId },
studentId : {ref : "user", type : mongoose.Types.ObjectId },
status : {type : String, enum: ["present", "absent"]}
})

const usermodel = mongoose.model("user", usersSchema);
const  classmodel = mongoose.model("class" , classSchema);
const  attendencemodel = mongoose.model("attendence" , attendenceSchema);

module.exports = {
    usermodel,
    classmodel,
    attendencemodel
}