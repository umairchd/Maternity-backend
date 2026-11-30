import { Router, type RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateParams } from "../../../middlewares/validator";
import {
  appointmentInputSchema,
  articleIdParamSchema,
  babyWeightInputSchema,
  diaperInputSchema,
  doseDayInputSchema,
  feedInputSchema,
  itemIdParamSchema,
  kickSessionInputSchema,
  medicineInputSchema,
  noteInputSchema,
  pressureInputSchema,
  recordDateParamSchema,
  recordIdParamSchema,
  symptomEntryInputSchema,
  weightInputSchema,
} from "./records.validators";
import * as records from "./records.controller";

const router = Router();

const byId = validateParams(recordIdParamSchema);
const byDate = validateParams(recordDateParamSchema);

function resource(
  path: string,
  params: RequestHandler,
  body: ZodTypeAny,
  put: Parameters<typeof asyncHandler>[0],
  remove?: Parameters<typeof asyncHandler>[0]
): void {
  router.put(path, params, validateBody(body), asyncHandler(put));
  if (remove) router.delete(path, params, asyncHandler(remove));
}

router.get("/records", asyncHandler(records.getRecords));

resource(
  "/appointments/:id",
  byId,
  appointmentInputSchema,
  records.putAppointment,
  records.removeAppointment
);
resource(
  "/medicines/:id",
  byId,
  medicineInputSchema,
  records.putMedicine,
  records.removeMedicine
);
resource(
  "/medicine-doses/:date",
  byDate,
  doseDayInputSchema,
  records.putDoseDay
);
resource(
  "/weights/:id",
  byId,
  weightInputSchema,
  records.putWeight,
  records.removeWeight
);
resource(
  "/blood-pressures/:id",
  byId,
  pressureInputSchema,
  records.putPressure,
  records.removePressure
);
resource(
  "/symptom-entries/:id",
  byId,
  symptomEntryInputSchema,
  records.putSymptomEntry,
  records.removeSymptomEntry
);
resource(
  "/notes/:date",
  byDate,
  noteInputSchema,
  records.putNote,
  records.removeNote
);
resource(
  "/kick-sessions/:id",
  byId,
  kickSessionInputSchema,
  records.putKickSession,
  records.removeKickSession
);
resource(
  "/feeds/:id",
  byId,
  feedInputSchema,
  records.putFeed,
  records.removeFeed
);
resource(
  "/diapers/:id",
  byId,
  diaperInputSchema,
  records.putDiaper,
  records.removeDiaper
);
resource(
  "/baby-weights/:id",
  byId,
  babyWeightInputSchema,
  records.putBabyWeight,
  records.removeBabyWeight
);

const byItem = validateParams(itemIdParamSchema);
router.put(
  "/checklist-ticks/:itemId",
  byItem,
  asyncHandler(records.putChecklistTick)
);
router.delete(
  "/checklist-ticks/:itemId",
  byItem,
  asyncHandler(records.removeChecklistTick)
);

const byArticle = validateParams(articleIdParamSchema);
router.put(
  "/bookmarks/:articleId",
  byArticle,
  asyncHandler(records.putBookmark)
);
router.delete(
  "/bookmarks/:articleId",
  byArticle,
  asyncHandler(records.removeBookmark)
);

export default router;
