import type { Request, Response } from "express";
import { requireUser } from "../../../middlewares/auth";
import { ApiResponse } from "../../../utils/ApiResponse";
import { requireFile } from "../../../utils/storage";
import type { SaveBabyInput, UpdateProfileInput } from "./profile.validators";
import {
  deleteBaby,
  deleteBabyPhoto,
  deleteMemberAccount,
  deleteMemberPhoto,
  getMemberProfile,
  replaceBabyPhoto,
  replaceMemberPhoto,
  saveBaby,
  updateMemberProfile,
} from "./profile.service";

export async function getProfile(req: Request, res: Response): Promise<void> {
  const profile = await getMemberProfile(requireUser(req).id);
  res.status(200).json(new ApiResponse(200, profile, "Profile"));
}

export async function patchProfile(req: Request, res: Response): Promise<void> {
  const profile = await updateMemberProfile(
    requireUser(req).id,
    req.body as UpdateProfileInput
  );
  res.status(200).json(new ApiResponse(200, profile, "Profile updated"));
}

export async function removeAccount(
  req: Request,
  res: Response
): Promise<void> {
  await deleteMemberAccount(requireUser(req).id);
  res.status(200).json(new ApiResponse(200, null, "Account deleted"));
}

export async function postPhoto(req: Request, res: Response): Promise<void> {
  const profile = await replaceMemberPhoto(
    requireUser(req).id,
    requireFile(req.file),
    req
  );
  res.status(200).json(new ApiResponse(200, profile, "Photo updated"));
}

export async function removePhoto(req: Request, res: Response): Promise<void> {
  const profile = await deleteMemberPhoto(requireUser(req).id);
  res.status(200).json(new ApiResponse(200, profile, "Photo removed"));
}

export async function putBaby(req: Request, res: Response): Promise<void> {
  const profile = await saveBaby(
    requireUser(req).id,
    req.body as SaveBabyInput
  );
  res.status(200).json(new ApiResponse(200, profile, "Baby saved"));
}

export async function removeBaby(req: Request, res: Response): Promise<void> {
  const profile = await deleteBaby(requireUser(req).id);
  res.status(200).json(new ApiResponse(200, profile, "Baby removed"));
}

export async function postBabyPhoto(
  req: Request,
  res: Response
): Promise<void> {
  const profile = await replaceBabyPhoto(
    requireUser(req).id,
    requireFile(req.file),
    req
  );
  res.status(200).json(new ApiResponse(200, profile, "Baby photo updated"));
}

export async function removeBabyPhoto(
  req: Request,
  res: Response
): Promise<void> {
  const profile = await deleteBabyPhoto(requireUser(req).id);
  res.status(200).json(new ApiResponse(200, profile, "Baby photo removed"));
}
