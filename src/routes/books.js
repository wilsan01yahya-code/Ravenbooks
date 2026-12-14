import { Router } from "express";
import { createBooksController } from "../controllers/books.js";

export function createBooksRouter(database) {
  const router = Router();
  const controller = createBooksController(database);

  router.get("/", controller.list);
  router.get("/:id", controller.getById);

  return router;
}
