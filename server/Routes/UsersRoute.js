import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import con from "../utils/db.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret_key";

export const verifyUser = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ Status: false, Error: "Not authenticated" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ Status: false, Error: "Invalid or expired token" });
    }
    req.id = decoded.id;
    req.role = decoded.role;
    req.username = decoded.username;
    next();
  });
};
/* PRIVREMENO
const isBcryptHash =
  typeof user.password === "string" &&
  (user.password.startsWith("$2a$") ||
    user.password.startsWith("$2b$") ||
    user.password.startsWith("$2y$"));

const passwordMatches = isBcryptHash
  ? await bcrypt.compare(password, user.password)
  : password === user.password;
*/

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      loginStatus: false,
      Error: "Korisničko ime i lozinka su obavezni.",
    });
  }

  try {
    const sql = "SELECT id, username, password FROM users WHERE username = ? LIMIT 1";
    const [result] = await con.query(sql, [username]);

    if (result.length === 0) {
      return res.status(401).json({
        loginStatus: false,
        Error: "Pogrešno korisničko ime ili lozinka.",
      });
    }

    const user = result[0];
    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({
        loginStatus: false,
        Error: "Pogrešno korisničko ime ili lozinka.",
      });
    }

    const token = jwt.sign(
      { role: "user", username: user.username, id: user.id },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      // secure: process.env.NODE_ENV === "production",
    });

    return res.json({ loginStatus: true });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      loginStatus: false,
      Error: "Greška pri prijavi.",
    });
  }
});

router.get("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    // secure: process.env.NODE_ENV === "production",
  });
  return res.json({ Status: true });
});

router.get("/verify", verifyUser, (req, res) => {
  return res.json({ Status: true, role: req.role, id: req.id, username: req.username });
});

export { router as UsersRoute };