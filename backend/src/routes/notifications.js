const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const { authenticate, requireAdmin } = require("../middleware/auth");

router.get("/", authenticate, notificationController.getList);
router.get("/unread-count", authenticate, notificationController.getUnreadCount);
router.put("/read-all", authenticate, notificationController.markAllRead);
router.put("/:id/read", authenticate, notificationController.markRead);
router.post("/", authenticate, requireAdmin, notificationController.create);

module.exports = router;
