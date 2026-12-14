import express from "express";
import con from "../utils/db.js";
import { withTransaction } from "../utils/transaction.js";

const router = express.Router();
// Get NUMBER for Search
router.get("/", async (req, res) => {
  try {
    const [result] = await con.query(
      `
      SELECT 
        n.*, 
        l.locality_name, 
        d.department_name,
        h.headquarters_name,
        h.short_name
      FROM numbers n
      LEFT JOIN locality l ON n.id_locality = l.id
      LEFT JOIN departments d ON n.id_departments = d.id
      LEFT JOIN headquarters h ON n.id_headquarters = h.id
      WHERE n.to_delete = 0 
      ORDER BY n.phone_name ASC
      `
    );
    return res.json(result);
  } catch (err) {
    return res.json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});
//Get Single NUMBER
router.get("/details/:phoneNumber", async (req, res) => {
  const { phoneNumber } = req.params;
  try {
    const [result] = await con.query(
      `
      SELECT 
        n.*, 
        l.locality_name, 
        d.department_name,
        h.headquarters_name,
        h.short_name
      FROM numbers n
      LEFT JOIN locality l ON n.id_locality = l.id
      LEFT JOIN departments d ON n.id_departments = d.id
      LEFT JOIN headquarters h ON n.id_headquarters = h.id
      WHERE n.phone_number = ? AND n.to_delete = 0
      `,
      [phoneNumber]
    );
    if (result.length > 0) {
      return res.status(200).json(result[0]);
    } else {
      return res.status(404).json({
        Status: false,
        Error: "Number not found.",
      });
    }
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});
//GET Numbers For Client Search
router.get("/client", async (req, res) => {
  try {
    const [result] = await con.query(
      `
      SELECT 
        n.*, 
        l.locality_name, 
        d.department_name,
        h.headquarters_name,
        h.short_name
      FROM numbers n
      INNER JOIN locality l
        ON l.id = n.id_locality
        AND l.is_deleted = 0
      INNER JOIN departments d
        ON d.id = n.id_departments
        AND d.id_locality = n.id_locality
        AND d.id_headquarters = n.id_headquarters
        AND d.is_deleted = 0
      INNER JOIN headquarters h
        ON h.id = n.id_headquarters
        AND h.is_deleted = 0
      WHERE n.to_delete = 0
        AND n.is_deleted = 0
        AND n.is_active = 1
      ORDER BY n.phone_name ASC
      `
    );
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});

// GET active numbers for the public headquarters and department search
router.get("/client/by-name", async (req, res) => {
  try {
    const [result] = await con.query(
      `
      SELECT
        n.*,
        h.id AS headquarters_id,
        d.id AS department_id,
        d.id_locality AS department_locality_id,
        d.locality_name,
        d.department_name,
        h.headquarters_name,
        h.short_name
      FROM headquarters h
      INNER JOIN (
        SELECT
          d.id,
          d.id_headquarters,
          d.id_locality,
          d.department_name,
          l.locality_name
        FROM departments d
        INNER JOIN locality l
          ON l.id = d.id_locality
          AND l.is_deleted = 0
        WHERE d.is_deleted = 0
      ) d ON d.id_headquarters = h.id
      LEFT JOIN numbers n
        ON n.id_departments = d.id
        AND n.id_headquarters = h.id
        AND n.id_locality = d.id_locality
        AND n.is_deleted = 0
        AND n.to_delete = 0
        AND n.is_active = 1
      WHERE h.is_deleted = 0
      ORDER BY h.headquarters_name ASC, d.department_name ASC, n.phone_name ASC
      `
    );
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});

// GEt DELETED Numbers
router.get("/deleted-numbers", async (req, res) => {
  try {
    const [result] = await con.query(
      `
      SELECT 
        n.*, 
        l.locality_name, 
        d.department_name,
        h.headquarters_name,
        h.short_name
      FROM numbers n
      LEFT JOIN locality l ON n.id_locality = l.id
      LEFT JOIN departments d ON n.id_departments = d.id
      LEFT JOIN headquarters h ON n.id_headquarters = h.id
      WHERE n.to_delete = 1
      ORDER BY n.phone_name ASC
      `
    );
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
  const {
    phone_name,
    phone_number,
    vip_number,
    id_headquarters,
    id_locality,
    id_departments,
  } = req.body;
  if (
    !phone_name ||
    !phone_number ||
    !id_headquarters ||
    !id_locality ||
    !id_departments
  ) {
    return res.status(400).json({
      Status: false,
      Error: "Invalid input",
      Details: "Sva polja moraju biti popunjena",
    });
  }
  try {
    const vipNumberToInsert = vip_number === 0 ? null : vip_number;
    const outcome = await withTransaction(con, async (connection) => {
      const [parents] = await connection.query(
        `SELECT
           locality.is_deleted AS locality_is_deleted,
           headquarters.is_deleted AS headquarters_is_deleted,
           departments.is_deleted AS department_is_deleted
         FROM departments
         INNER JOIN locality
           ON locality.id = departments.id_locality
         INNER JOIN headquarters
           ON headquarters.id = departments.id_headquarters
         WHERE departments.id = ?
           AND departments.id_locality = ?
           AND departments.id_headquarters = ?
         FOR UPDATE`,
        [id_departments, id_locality, id_headquarters]
      );
      if (parents.length === 0) {
        return {
          status: 400,
          body: {
            Status: false,
            Error: "Invalid parent entities",
            Details: "The selected locality, headquarters, or department does not exist.",
          },
        };
      }

      const isHierarchyActive =
        !parents[0].locality_is_deleted &&
        !parents[0].headquarters_is_deleted &&
        !parents[0].department_is_deleted;
      const [result] = await connection.query(
        `INSERT INTO numbers
           (phone_name, phone_number, vip_number, id_locality, id_headquarters, id_departments, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          phone_name,
          phone_number,
          vipNumberToInsert,
          id_locality,
          id_headquarters,
          id_departments,
          isHierarchyActive ? 1 : 0,
        ]
      );
      return {
        status: 201,
        body: {
          Status: true,
          Message: "Number added successfully",
          InsertedID: result.insertId,
        },
      };
    });
    return res.status(outcome.status).json(outcome.body);
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Insertion Error",
      Details: err.message,
    });
  }
});

/* UPDATE Number */
router.put("/update/:id", async (req, res) => {
  const { id } = req.params;
  const {
    phone_name,
    phone_number,
    vip_number,
    id_headquarters,
    id_locality,
    id_departments,
  } = req.body;

  if (
    !phone_name ||
    !phone_number ||
    !id_headquarters ||
    !id_locality ||
    !id_departments
  ) {
    return res.status(400).json({
      Status: false,
      Error: "Invalid input",
      Details: "Sva polja moraju biti popunjena",
    });
  }

  try {
    const vipNumberToUpdate = vip_number === "" ? null : vip_number;

    const outcome = await withTransaction(con, async (connection) => {
      const [parents] = await connection.query(
        `SELECT departments.id
         FROM departments
         INNER JOIN locality
           ON locality.id = departments.id_locality
         INNER JOIN headquarters
           ON headquarters.id = departments.id_headquarters
         WHERE departments.id = ?
           AND departments.id_locality = ?
           AND departments.id_headquarters = ?
         FOR UPDATE`,
        [id_departments, id_locality, id_headquarters]
      );
      if (parents.length === 0) {
        return {
          status: 400,
          body: {
            Status: false,
            Error: "Invalid parent entities",
            Details: "The selected locality, headquarters, or department does not exist.",
          },
        };
      }

      const [existing] = await connection.query(
        "SELECT id FROM numbers WHERE id = ? FOR UPDATE",
        [id]
      );
      if (existing.length === 0) {
        return {
          status: 404,
          body: {
            Status: false,
            Error: "Not Found",
            Details: "No number found with the provided ID.",
          },
        };
      }

      await connection.query(
        `UPDATE numbers
         SET phone_name = ?,
             phone_number = ?,
             vip_number = ?,
             id_headquarters = ?,
             id_locality = ?,
             id_departments = ?
         WHERE id = ?`,
        [
          phone_name,
          phone_number,
          vipNumberToUpdate,
          id_headquarters,
          id_locality,
          id_departments,
          id,
        ]
      );
      return {
        status: 200,
        body: {
          Status: true,
          Message: "Number updated successfully",
          UpdatedID: id,
        },
      };
    });
    return res.status(outcome.status).json(outcome.body);
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Update Error",
      Details: err.message,
    });
  }
});

// Set NUMBER InActive
router.put("/invisible/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await con.query(
      "UPDATE numbers SET is_active = 0 WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ Status: false, Error: "Number not found" });
    }
    return res.json({
      Status: true,
      Message: "Number marked as inactive successfully",
    });
  } catch (err) {
    return res
      .status(500)
      .json({ Status: false, Error: "Update Error", Details: err.message });
  }
});
// Set NUMBER Active
router.put("/visible/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const outcome = await withTransaction(con, async (connection) => {
      const [rows] = await connection.query(
        `SELECT
           COALESCE(n.to_delete, 1) AS to_delete,
           COALESCE(l.is_deleted, 1) AS locality_is_deleted,
           COALESCE(h.is_deleted, 1) AS headquarters_is_deleted,
           COALESCE(d.is_deleted, 1) AS department_is_deleted
         FROM numbers n
         LEFT JOIN locality l ON l.id = n.id_locality
         LEFT JOIN headquarters h ON h.id = n.id_headquarters
         LEFT JOIN departments d
           ON d.id = n.id_departments
           AND d.id_locality = n.id_locality
           AND d.id_headquarters = n.id_headquarters
         WHERE n.id = ?
         FOR UPDATE`,
        [id]
      );
      if (rows.length === 0) {
        return {
          status: 404,
          body: { Status: false, Error: "Number not found" },
        };
      }

      const number = rows[0];
      if (number.to_delete) {
        return {
          status: 409,
          body: {
            Status: false,
            Error: "Deleted number must be returned before activation",
          },
        };
      }
      if (
        number.locality_is_deleted ||
        number.headquarters_is_deleted ||
        number.department_is_deleted
      ) {
        return {
          status: 409,
          body: {
            Status: false,
            Error:
              "All related hierarchy levels must be active before activating this number",
          },
        };
      }

      await connection.query("UPDATE numbers SET is_active = 1 WHERE id = ?", [
        id,
      ]);
      return {
        status: 200,
        body: {
          Status: true,
          Message: "Number marked as active successfully",
        },
      };
    });
    return res.status(outcome.status).json(outcome.body);
  } catch (err) {
    return res
      .status(500)
      .json({ Status: false, Error: "Update Error", Details: err.message });
  }
});
// Set NUMBER Deleted
router.put("/delete/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await con.query(
      "UPDATE numbers SET to_delete = 1 WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ Status: false, Error: "Number not found" });
    }
    return res.json({
      Status: true,
      Message: "Number deleted successfully",
    });
  } catch (err) {
    return res
      .status(500)
      .json({ Status: false, Error: "Update Error", Details: err.message });
  }
});
// Return Deleted NUMBER
router.put("/return/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const outcome = await withTransaction(con, async (connection) => {
      const [rows] = await connection.query(
        `SELECT
           COALESCE(l.is_deleted, 1) AS locality_is_deleted,
           COALESCE(h.is_deleted, 1) AS headquarters_is_deleted,
           COALESCE(d.is_deleted, 1) AS department_is_deleted
         FROM numbers n
         LEFT JOIN locality l ON l.id = n.id_locality
         LEFT JOIN headquarters h ON h.id = n.id_headquarters
         LEFT JOIN departments d
           ON d.id = n.id_departments
           AND d.id_locality = n.id_locality
           AND d.id_headquarters = n.id_headquarters
         WHERE n.id = ?
         FOR UPDATE`,
        [id]
      );
      if (rows.length === 0) {
        return {
          status: 404,
          body: { Status: false, Error: "Number not found" },
        };
      }

      const number = rows[0];
      const hierarchyIsActive =
        !number.locality_is_deleted &&
        !number.headquarters_is_deleted &&
        !number.department_is_deleted;
      await connection.query(
        "UPDATE numbers SET to_delete = 0, is_active = ? WHERE id = ?",
        [hierarchyIsActive ? 1 : 0, id]
      );

      return {
        status: 200,
        body: {
          Status: true,
          Message: hierarchyIsActive
            ? "Number returned and activated successfully"
            : "Number returned but left inactive because a related hierarchy level is inactive",
        },
      };
    });
    return res.status(outcome.status).json(outcome.body);
  } catch (err) {
    return res
      .status(500)
      .json({ Status: false, Error: "Update Error", Details: err.message });
  }
});

////COUNTERS////
/// Deleted Numbers Counter
router.get("/deleted-count", async (req, res) => {
  try {
    const [result] = await con.query(
      "SELECT COUNT(*) AS deleted_numbers_count FROM numbers WHERE to_delete = TRUE"
    );
    return res.status(200).json(result[0]);
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});

///VIP NUmbers Counter
router.get("/vip-count", async (req, res) => {
  try {
    const [result] = await con.query(
      /*"SELECT COUNT(*) AS vip_numbers FROM numbers WHERE vip_number IS NOT NULL AND to_delete = FALSE"*/
        ` SELECT 
            COUNT(*) AS numbers_count 
            FROM 
            numbers 
            WHERE 
            LENGTH(CAST(phone_number AS CHAR)) = 5
            AND (
                CAST(phone_number AS CHAR) LIKE '26%'
                OR CAST(phone_number AS CHAR) LIKE '27%'
            )
            AND to_delete = FALSE;
        `
    );

    return res.status(200).json(result[0]);
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});

//Locality Counter
router.get("/locality-count", async (req, res) => {
  try {
    const [result] = await con.query(
      `
      SELECT 
          L.locality_name,
          L.locality_color,
          COUNT(N.id) AS number_count
      FROM
          locality AS L
      LEFT JOIN
          numbers AS N ON N.id_locality = L.id
      WHERE
          N.to_delete = FALSE OR N.to_delete IS NULL
      GROUP BY
          L.id, L.locality_name, L.locality_color
      ORDER BY
          L.locality_name ASC;
      `
    );
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      Status: false,
      Error: "Query Error",
      Details: err.message,
    });
  }
});

export { router as NumberRoute };
