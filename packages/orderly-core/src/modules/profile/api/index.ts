import { apiClient } from "../../../shared/http/api-client";
import type { ProfileRepository } from "./repository";
import { HttpProfileRepository } from "./http-profile.repository";

export const profileRepository: ProfileRepository = new HttpProfileRepository(
  apiClient,
);
