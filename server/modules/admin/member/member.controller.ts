import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type {
  ListMembersQuery,
  UpdateMemberStatusInput,
} from "./member.validators";
import {
  deleteMember,
  getMemberDetail,
  listMembers,
  updateMemberStatus,
} from "./member.service";

export async function getMembers(req: Request, res: Response): Promise<void> {
  const { items, pagination } = await listMembers(
    req.query as unknown as ListMembersQuery
  );
  res.status(200).json(new ApiResponse(200, items, "Members", pagination));
}

export async function getMember(req: Request, res: Response): Promise<void> {
  const member = await getMemberDetail(req.params.id as string);
  res.status(200).json(new ApiResponse(200, member, "Member"));
}

export async function patchMemberStatus(
  req: Request,
  res: Response
): Promise<void> {
  const member = await updateMemberStatus(
    auditActor(req),
    req.params.id as string,
    req.body as UpdateMemberStatusInput
  );
  res.status(200).json(new ApiResponse(200, member, "Member status updated"));
}

export async function removeMember(req: Request, res: Response): Promise<void> {
  await deleteMember(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "Member deleted"));
}
