import { Router } from "express";
import { createPagesController } from "../controllers/pages.js";

export function createPagesRouter(database) {
  const router = Router();
  const controller = createPagesController(database);

  router.get("/", controller.home);
  router.get("/recherche", controller.search);
  router.get("/livre/:id", controller.book);

  return router;
}
