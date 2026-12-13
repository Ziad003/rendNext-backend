import { PropertyStatus } from "../../generated/prisma/enums.js";

export interface ICreateProperPayload{
    title:string;
    description: string;
    rent: number | string;
    address: string;
    city: string;
    state?: string;
    country?: string;
    bedrooms: number;
    bathrooms: number;
    areaSqft: number;
    amenities?: string[];
    image?: string[];
    status?: PropertyStatus;
    categoryId: string;
}

export interface IPropertyFilterQuery {
  search?: string;
  city?: string;
  categoryId?: string;
  status?: PropertyStatus;
  minRent?: string;
  maxRent?: string;
  bedrooms?: string;
  bathrooms?: string;
  landlordId?: string;
  page?: string;
  limit?: string;
  sortBy?: "createdAt" | "rent" | "areaSqft";
  sortOrder?: "asc" | "desc";
}