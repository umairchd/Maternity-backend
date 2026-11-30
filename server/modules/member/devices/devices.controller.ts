import type { Request, Response } from "express";
import { requireUser } from "../../../middlewares/auth";
import { ApiResponse } from "../../../utils/ApiResponse";
import type { RegisterDeviceInput } from "./devices.validators";
import { registerDevice, unregisterDevice } from "./devices.service";

export async function putDevice(req: Request, res: Response): Promise<void> {
  const device = await registerDevice(
    requireUser(req).id,
    req.body as RegisterDeviceInput
  );
  res.status(200).json(new ApiResponse(200, device, "Device registered"));
}

export async function removeDevice(req: Request, res: Response): Promise<void> {
  await unregisterDevice(requireUser(req).id, req.params.token as string);
  res.status(200).json(new ApiResponse(200, null, "Device removed"));
}
