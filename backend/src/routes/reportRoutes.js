import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { downloadReportPdf } from "../controllers/reportController.js";

const routes = Router();

routes.use(protect);
routes.get("/pdf", downloadReportPdf);

export default routes;