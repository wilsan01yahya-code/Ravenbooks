import { Router } from "express";
import { createLibrariesController } from "../controllers/libraries.js";

export function createLibrariesRouter(database) {
  const router = Router();
  const controller = createLibrariesController(database);

  router.get("/", controller.list);
  router.get("/:id", controller.getById);

  return router;
}
