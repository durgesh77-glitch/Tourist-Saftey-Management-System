import { Router, type IRouter } from "express";
import accessRouter from "./access";
import healthRouter from "./health";
import overviewRouter from "./overview";
import tripsRouter from "./trips";

const router: IRouter = Router();

router.use(healthRouter);
router.use(accessRouter);
router.use(overviewRouter);
router.use(tripsRouter);

export default router;
