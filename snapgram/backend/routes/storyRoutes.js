import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { createStory, storyFeed, deleteStory } from "../controllers/storyController.js";
const router = Router();
router.use(protect);
router.get("/", storyFeed);
router.post("/", createStory);
router.delete("/:id", deleteStory);
export default router;
