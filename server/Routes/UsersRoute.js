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

  jwt.verify(token, JWT_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(403).json({ Status: false, Error: "Invalid or expired token" });
    }

    try {
      const [rows] = await con.query(
        "SELECT is_active FROM users WHERE id = ? LIMIT 1",
        [decoded.id]
      );

      if (rows.length === 0 || !rows[0].is_active) {
        res.clearCookie("token", { httpOnly: true, sameSite: "lax" });
        return res.status(403).json({ Status: false, Error: "User is inactive" });
      }
    } catch (dbErr) {
      return res.status(500).json({ Status: false, Error: "Verification error" });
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
    const sql = "SELECT id, username, password, is_active FROM users WHERE username = ? LIMIT 1";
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

    if (!user.is_active) {
      return res.status(403).json({
        loginStatus: false,
        Error: "Korisnički račun je isključen.",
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

router.get("/", async (req, res) => {
  try {
    const [result] = await con.query("SELECT * FROM users ORDER BY username ASC");
    return res.json(result);
  } catch (err) {
    return res.json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});

router.post("/add", async (req, res) => {
  const { last_name, first_name, username, password } = req.body; // Extract data from request body

  if (!last_name || !first_name || !username || !password) {
    return res.status(400).json({
      Status: false,
      Error: "Invalid input",
      Details: "All fields are required.",
    });
  }

  try {
    // Check if the username already exists in the table
    const [existingUser] = await con.query(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        Status: false,
        Error: "Conflict",
        Details: "Username already exists.",
      });
    }

    // Insert the new locality
    const [result] = await con.query(
      "INSERT INTO users (last_name, first_name, username, password) VALUES (?, ?, ?, ?)",
      [last_name, first_name, username, await bcrypt.hash(password, 10)]
    );

    return res.status(201).json({
      Status: true,
      Message: "User added successfully",
      InsertedID: result.insertId, // ID of the inserted row
    });
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Insertion Error",
      Details: err.message,
    });
  }
});

/* UPDATE User */
router.put("/update/:id", async (req, res) => {
  const { id } = req.params; // Extract the ID from the URL parameters
  const { first_name, last_name, password } = req.body; // Extract data from the request body

  // Validate that required fields are provided
  if (!first_name || !last_name || !password) {
    return res.status(400).json({
      Status: false,
      Error: "Invalid input",
      Details: "All fields are required for update.",
    });
  }

  try {
    // Update query
    const [result] = await con.query(
      "UPDATE users SET first_name = ?, last_name = ?, password = ? WHERE id = ?",
      [first_name, last_name, await bcrypt.hash(password, 10), id]
    );

    // Check if any row was updated
    if (result.affectedRows === 0) {
      return res.status(404).json({
        Status: false,
        Error: "Not Found",
        Details: "No user found with the provided ID.",
      });
    }

    return res.status(200).json({
      Status: true,
      Message: "User updated successfully",
      UpdatedID: id,
    });
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Update Error",
      Details: err.message,
    });
  }
});



/* UPDATE  User INVISIBLE */
router.put("/invisible/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await con.query(
      "UPDATE users SET is_active = 0 WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      // If no rows were updated, return a not found error
      return res
        .status(404)
        .json({ Status: false, Error: "User not found" });
    }

    return res.json({
      Status: true,
      Message: "User marked as inactive successfully",
    });
  } catch (err) {
    return res
      .status(500)
      .json({ Status: false, Error: "Update Error", Details: err.message });
  }
});

/* UPDATE  User VISIBLE */
router.put("/visible/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await con.query(
      "UPDATE users SET is_active = 1 WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      // If no rows were updated, return a not found error
      return res
        .status(404)
        .json({ Status: false, Error: "User not found" });
    }

    return res.json({
      Status: true,
      Message: "User marked as active successfully",
    });
  } catch (err) {
    return res
      .status(500)
      .json({ Status: false, Error: "Update Error", Details: err.message });
  }
});

export { router as UsersRoute };