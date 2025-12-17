const jwt = require("jsonwebtoken");
const secret = "qwertyu";

 function middleware(req, res, next) {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized, token missing or invalid",
    });
  }
  try {
    const obj = jwt.verify(token, secret);
    req.userId = obj.userId;
    req.role = obj.role;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized, token missing or invalid",
    });
  }
}

module.exports = middleware