const z = require("zod")

const authSchema1 = z.object({
    name : z.string(),
    email: z.email() ,
    password : z.string().min(6),
    role :   z.literal(["teacher", "student"]),
})

const authSchema2 = z.object({
    email: z.email() ,
    password : z.string().min(6)
})
const classNameSchema = z.object({
    className : z.string()
})

const studentIdSchema = z.object({
    studentId : z.string()
})

const classIdSchema = z.object({
    classId : z.string()
})


module.exports = {
    authSchema1,
    authSchema2,
    classNameSchema,
    studentIdSchema,
    classIdSchema
}