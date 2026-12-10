import { apiClient } from "../../../shared/http/api-client";
import type { AuthRepository } from "./repository";
import { HttpAuthRepository } from "./http-auth.repository";

export const authRepository: AuthRepository = new HttpAuthRepository(apiClient);
