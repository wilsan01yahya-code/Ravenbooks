import { Router } from "express";
import { createPagesController } from "../controllers/pages.js";

export function createPagesRouter() {
  const router = Router();
  const controller = createPagesController();

  router.get("/", controller.home);

  return router;
}
