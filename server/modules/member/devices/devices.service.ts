import { prisma } from "../../../db";
import type { Platform } from "../../../../shared/constants";
import type {
  DeviceRegistration,
  RegisterDeviceInput,
} from "./devices.validators";

export async function registerDevice(
  userId: string,
  input: RegisterDeviceInput
): Promise<DeviceRegistration> {
  const device = await prisma.device.upsert({
    where: { token: input.token },
    create: { userId, ...input },
    update: {
      userId,
      platform: input.platform,
      announcements: input.announcements,
    },
  });
  return {
    platform: device.platform as Platform,
    token: device.token,
    announcements: device.announcements,
  };
}

export async function unregisterDevice(
  userId: string,
  token: string
): Promise<void> {
  await prisma.device.deleteMany({ where: { userId, token } });
}
