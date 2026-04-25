const express = require("express");
const app = express();
const jwt = require("jsonwebtoken");
const {
  authSchema1,
  authSchema2,
  classNameSchema,
  studentIdSchema,
  classIdSchema,
} = require("./z.js");

const { usermodel, classmodel, attendencemodel } = require("./mongoose.js");
const secret = "qwertyu";
const middleware = require("./middleware.js");

app.use(express.json());


app.post("/auth/signup", async (req, res) => {
  try {
    const { data, success } = authSchema1.safeParse(req.body);
    if (!success) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid request schema" });
    }
    const foundUser = await usermodel.findOne({
      email: data.email,
    });

    if (foundUser) {
      return res.status(400).json({
        success: false,
        error: "Email already exists",
      });
    }

    const user = await usermodel.create({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: data.name,
        email: data.email,
        role: data.role,
      },
    });
  } catch (err) {}
});

app.post("/auth/login", async (req, res) => {
  try {
    const { data, success } = authSchema2.safeParse(req.body);
    if (!success) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid request schema" });
    }
    const user = await usermodel.findOne({
      email: data.email,
      password: data.password,
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, secret);
    res.status(200).json({
      success: true,
      data: {
        token: token,
      },
    });
  } catch (err) {}
});

app.get("/auth/me", middleware, async (req, res) => {
  try {
    const userId = req.userId;
    const user = await usermodel.findOne({
      _id: userId,
    });

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {}
});

app.post("/class", middleware, async (req, res) => {
  try {
    const { data, success } = classNameSchema.safeParse(req.body);
    if (!success) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid request schema" });
    }

    const role = req.role;
    const userId = req.userId;

    if (role == "student") {
      return res.status(403).json({
        success: false,
        error: "Forbidden, teacher access required",
      });
    }

    const createClass = await classmodel.create({
      className: data.className,
      teacherId: userId,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: createClass._id,
        className: createClass.className,
        teacherId: createClass.teacherId,
        studentIds: createClass.studentId,
      },
    });
  } catch (err) {}
});

app.post("/class/:id/add-student", middleware, async (req, res) => {
  try {
    const { data, success } = studentIdSchema.safeParse(req.body);
    if (!success) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid request schema" });
    }
    const classId = req.params.id;
    const role = req.role;
    const userId = req.userId;

    if (role == "student") {
      return res.status(403).json({
        success: false,
        error: "Forbidden, teacher access required",
      });
    }

    const foundClass = await classmodel.findOne({
      _id: classId,
    });

    if (!foundClass) {
      return res.status(404).json({
        success: false,
        error: "Class not found",
      });
    }

    if (foundClass.teacherId != userId) {
      return res.status(403).json({
        success: false,
        error: "Forbidden, not class teacher",
      });
    }

    foundClass.studentId.push(data.studentId);
    await foundClass.save();

    res.status(200).json({
      success: true,
      data: {
        _id: foundClass._id,
        className: foundClass.className,
        teacherId: foundClass.teacherId,
        studentIds: foundClass.studentId,
      },
    });
  } catch (err) {}
});

app.get("/class/:id", middleware, async (req, res) => {
  const role = req.role;
  const userId = req.userId;
  const classId = req.params.id;

  const foundclass = await classmodel.findOne({
    _id: classId,
  });

  if (!foundclass) {
    return res.status(404).json({
      success: false,
      error: "Class not found",
    });
  }

  if (role == "teacher") {
    // const user = await  usermodel.foundOne({
    //   _id: userId,
    // });
    if (foundclass.teacherId != userId) {
      return res.status(403).json({
        success: false,
        error: "Forbidden, not class teacher",
      });
    }
    const promises = foundclass.studentId.map((u) =>
      usermodel.findOne({ _id: u }, { password: 0, role: 0 })
    );

    const mapped = await Promise.all(promises);
    res.status(200).json({
      success: true,
      data: {
        _id: classId,
        className: foundclass.className,
        teacherId: foundclass.teacherId,
        students: mapped,
      },
    });
  } else if (role == "student") {
    const founduserid = foundclass.studentId.find(
      (element) => element == userId
    );
    if (!founduserid) {
      return res.status(403).json({
        success: false,
        error: "Forbidden, not class teacher",
      });
    }
    //     const promises = foundclass.studentId.map(
    //        (u) =>
    //          usermodel.findOne({
    //           _id: u,
    //         })
    //     );
    //   const mapped = await Promise.all(promises);

    const studentIds = foundclass.studentId;
    const mapped = await usermodel.find(
      { _id: { $in: studentIds } },
      { password: 0, role: 0 }
    );

    res.status(200).json({
      success: true,
      data: {
        _id: classId,
        className: foundclass.className,
        teacherId: foundclass.teacherId,
        students: mapped,
      },
    });
  }
});

app.get("/students", middleware, async (req, res) => {
  const role = req.role;
  const userId = req.userId;
  if (role == "student") {
    return res.status(403).json({
      success: false,
      error: "Forbidden, teacher access required",
    });
  }

  // const classFound = await classmodel.findOne({
  //   teacherId: userId,
  // });

  // const promises = classFound[studentId].map((u) =>
  //   usermodel.findOne({
  //     _id: u,
  //   })
  // );
  // const mapped = await Promise.all(promises);

  const mapped = await usermodel.find(
    { role: "student" },
    { password: 0, role: 0 }
  );

  res.status(200).json({
    success: true,
    data: mapped,
  });
});

// app.get("/class/:id/my-attendence", middleware, (req, res) => {
//   try {
//     const { data, success } = studentIdSchema.safeParse(req.params);
//     if (!success) {
//       return res
//         .status(400)
//         .json({ success: false, error: "Invalid request schema" });
//     }
//     const role = req.role;
//     const userId = req.userId;
//     if (role == "teacher") {
//       return res.status(201).json({});
//     }

//     res.json({
//       success: true,
//       data: {
//         classId: "c101",
//         status: "present",
//       },
//     });

//   } catch (err) {}
// });

app.post("/attendence/start", middleware, async (req, res) => {
  try {
    const { data, success } = classIdSchema.safeParse(req.body);
    if (!success) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid request schema" });
    }
    const role = req.role;
    const userId = req.userId;

    if (role == "student") {
      return res.status(403).json({
        success: false,
        error: "Forbidden, teacher access required",
      });
    }

    await classmodel.foundOne({
      _id: data.classId,
    });
    
  } catch (err) {}
});

/*
  activeSession = {
  classId: req.body.classId,
  startedAt: new Date().toISOString(),
  attendance: {}
}  
*/

app.listen(3000, () => {
  console.log("server is running");
});
