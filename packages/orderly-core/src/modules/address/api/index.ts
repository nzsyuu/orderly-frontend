import { apiClient } from "../../../shared/http/api-client";
import type { AddressRepository } from "./repository";
import { HttpAddressRepository } from "./http-address.repository";

export const addressRepository: AddressRepository = new HttpAddressRepository(
  apiClient,
);
