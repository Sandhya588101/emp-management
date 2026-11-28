
// import { Router } from "express";
// import { authenticate } from "../../middleware/auth.middleware.js";
// import {
//   getAll,
//   getOne,
//   create,
//   update,
//   remove,
// } from "./controller.js";

// const router = Router();

// router.use(authenticate);

// router.get("/", getAll);
// router.get("/:id", getOne);
// router.post("/", create);
// router.put("/:id", update);
// router.delete("/:id", remove);

// export default router;

import { Router } from "express";
import {
  authenticate,
  authorizeAdmin,
} from "../../middleware/auth.middleware.js";

import { getAllEmployees } from "./controller/getemployees.controller.js";

const router = Router();

router.use(authenticate, authorizeAdmin);

router.get("/", getAllEmployees);

export default router;