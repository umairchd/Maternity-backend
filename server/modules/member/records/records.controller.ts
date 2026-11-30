import type { Request, Response } from "express";
import { requireUser } from "../../../middlewares/auth";
import { ApiResponse } from "../../../utils/ApiResponse";
import {
  addBookmark,
  deleteAppointment,
  deleteBabyWeight,
  deleteBookmark,
  deleteDiaper,
  deleteFeed,
  deleteKickSession,
  deleteMedicine,
  deleteNote,
  deletePressure,
  deleteSymptomEntry,
  deleteWeight,
  getRecordsSnapshot,
  saveDoseDay,
  saveNote,
  tickChecklistItem,
  untickChecklistItem,
  upsertAppointment,
  upsertBabyWeight,
  upsertDiaper,
  upsertFeed,
  upsertKickSession,
  upsertMedicine,
  upsertPressure,
  upsertSymptomEntry,
  upsertWeight,
} from "./records.service";

type Handler = (req: Request, res: Response) => Promise<void>;

const param = (req: Request, name: string): string =>
  req.params[name] as string;

function withBody<I, O>(
  name: string,
  save: (userId: string, key: string, input: I) => Promise<O>,
  message: string
): Handler {
  return async (req, res) => {
    const result = await save(
      requireUser(req).id,
      param(req, name),
      req.body as I
    );
    res.status(200).json(new ApiResponse(200, result, message));
  };
}

function withKey(
  name: string,
  remove: (userId: string, key: string) => Promise<void>,
  message: string
): Handler {
  return async (req, res) => {
    await remove(requireUser(req).id, param(req, name));
    res.status(200).json(new ApiResponse(200, null, message));
  };
}

export async function getRecords(req: Request, res: Response): Promise<void> {
  const snapshot = await getRecordsSnapshot(requireUser(req).id);
  res.status(200).json(new ApiResponse(200, snapshot, "Records"));
}

export const putAppointment = withBody(
  "id",
  upsertAppointment,
  "Appointment saved"
);
export const removeAppointment = withKey(
  "id",
  deleteAppointment,
  "Appointment deleted"
);
export const putMedicine = withBody("id", upsertMedicine, "Medicine saved");
export const removeMedicine = withKey("id", deleteMedicine, "Medicine deleted");
export const putDoseDay = withBody("date", saveDoseDay, "Doses saved");
export const putWeight = withBody("id", upsertWeight, "Weight saved");
export const removeWeight = withKey("id", deleteWeight, "Weight deleted");
export const putPressure = withBody(
  "id",
  upsertPressure,
  "Blood pressure saved"
);
export const removePressure = withKey(
  "id",
  deletePressure,
  "Blood pressure deleted"
);
export const putSymptomEntry = withBody(
  "id",
  upsertSymptomEntry,
  "Symptoms saved"
);
export const removeSymptomEntry = withKey(
  "id",
  deleteSymptomEntry,
  "Symptoms deleted"
);
export const putNote = withBody("date", saveNote, "Note saved");
export const removeNote = withKey("date", deleteNote, "Note deleted");
export const putKickSession = withBody(
  "id",
  upsertKickSession,
  "Kick session saved"
);
export const removeKickSession = withKey(
  "id",
  deleteKickSession,
  "Kick session deleted"
);
export const putFeed = withBody("id", upsertFeed, "Feed saved");
export const removeFeed = withKey("id", deleteFeed, "Feed deleted");
export const putDiaper = withBody("id", upsertDiaper, "Diaper change saved");
export const removeDiaper = withKey(
  "id",
  deleteDiaper,
  "Diaper change deleted"
);
export const putBabyWeight = withBody(
  "id",
  upsertBabyWeight,
  "Baby weight saved"
);
export const removeBabyWeight = withKey(
  "id",
  deleteBabyWeight,
  "Baby weight deleted"
);
export const putChecklistTick = withKey(
  "itemId",
  tickChecklistItem,
  "Item ticked"
);
export const removeChecklistTick = withKey(
  "itemId",
  untickChecklistItem,
  "Item unticked"
);
export const putBookmark = withKey("articleId", addBookmark, "Bookmark saved");
export const removeBookmark = withKey(
  "articleId",
  deleteBookmark,
  "Bookmark removed"
);
