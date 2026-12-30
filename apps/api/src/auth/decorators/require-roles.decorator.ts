import { SetMetadata } from "@nestjs/common";
import type { AppRole } from "../auth.types";

export const REQUIRED_ROLES_KEY = "required_roles";

export const RequireRoles = (...roles: Array<AppRole>) => SetMetadata(REQUIRED_ROLES_KEY, roles);
