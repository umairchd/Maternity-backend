import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type {
  DoctorInput,
  DoctorStatusInput,
  ListDoctorsQuery,
} from "./doctor.validators";
import {
  createDoctor,
  getDoctor,
  listDoctors,
  setDoctorStatus,
  updateDoctor,
} from "./doctor.service";

export async function getDoctors(req: Request, res: Response): Promise<void> {
  const { items, pagination } = await listDoctors(
    req.query as unknown as ListDoctorsQuery
  );
  res.status(200).json(new ApiResponse(200, items, "Doctors", pagination));
}

export async function getDoctorDetail(
  req: Request,
  res: Response
): Promise<void> {
  res
    .status(200)
    .json(
      new ApiResponse(200, await getDoctor(req.params.id as string), "Doctor")
    );
}

export async function postDoctor(req: Request, res: Response): Promise<void> {
  const doctor = await createDoctor(auditActor(req), req.body as DoctorInput);
  res.status(201).json(new ApiResponse(201, doctor, "Doctor added"));
}

export async function patchDoctor(req: Request, res: Response): Promise<void> {
  const doctor = await updateDoctor(
    auditActor(req),
    req.params.id as string,
    req.body as Partial<DoctorInput>
  );
  res.status(200).json(new ApiResponse(200, doctor, "Doctor saved"));
}

export async function patchDoctorStatus(
  req: Request,
  res: Response
): Promise<void> {
  const doctor = await setDoctorStatus(
    auditActor(req),
    req.params.id as string,
    req.body as DoctorStatusInput
  );
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        doctor,
        doctor.active ? "Doctor activated" : "Doctor deactivated"
      )
    );
}
