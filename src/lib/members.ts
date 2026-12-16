import { z } from "zod";

const date = z.union([z.iso.date(), z.literal("")]);

export const memberSchema = z.object({
  member_no: z.union([z.literal(""), z.coerce.number().int().min(1).max(99999999)]),
  full_name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  address: z.string().trim(),
  nic: z.string().trim().max(30),
  date_of_birth: date,
  joined_on: date,
  monthly_fee: z.coerce.number().min(0).max(99999999),
  status: z.enum(["active", "inactive"]),
});