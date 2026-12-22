import { Router, type IRouter } from "express";
import classesRouter from "./classes";
import eventsRouter from "./events";
import healthRouter from "./health";
import kioskRouter from "./kiosk";
import photosRouter from "./photos";
import settingsRouter from "./settings";
import socialImportsRouter from "./socialImports";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(kioskRouter);
router.use(classesRouter);
router.use(eventsRouter);
router.use(photosRouter);
router.use(settingsRouter);
router.use(socialImportsRouter);
router.use(storageRouter);

export default router;
