import express from "express";
import cors from "cors";
import { LocationRoute } from "./Routes/LocationRoute.js";
import { HeadquartersRoute } from "./Routes/HeadquartersRoute.js";
import { DepartmentRoute } from "./Routes/DepartmentRoute.js";
import { NumberRoute } from "./Routes/NumberRoute.js";
import { UsersRoute } from "./Routes/UsersRoute.js";
import Jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const app = express();
app.use(
  cors({
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json())
app.use(cookieParser())
app.use('/location', LocationRoute)
app.use('/headquarter', HeadquartersRoute)
app.use('/department', DepartmentRoute)
app.use('/number', NumberRoute)
app.use("/auth", UsersRoute);
app.use("/users", UsersRoute);
app.use(express.static('Public'))

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});
