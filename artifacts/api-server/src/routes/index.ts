import { Router, type IRouter } from "express";
import accessRouter from "./access";
import healthRouter from "./health";
import overviewRouter from "./overview";

const router: IRouter = Router();

router.use(healthRouter);
router.use(accessRouter);
router.use(overviewRouter);

export default router;
