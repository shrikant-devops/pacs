import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import hospitalsRouter from "./hospitals";
import usersRouter from "./users";
import patientsRouter from "./patients";
import studiesRouter from "./studies";
import reportsRouter from "./reports";
import worklistRouter from "./worklist";
import analyticsRouter from "./analytics";
import auditLogsRouter from "./audit-logs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(hospitalsRouter);
router.use(usersRouter);
router.use(patientsRouter);
router.use(studiesRouter);
router.use(reportsRouter);
router.use(worklistRouter);
router.use(analyticsRouter);
router.use(auditLogsRouter);

export default router;
