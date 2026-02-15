export interface Destination {
  id: number;
  nameEn: string;
  nameAr: string;
  descriptionAr?: string;
  descriptionEn?: string;
  country: string;
  city?: string;
  imageUrl?: string;
  displayOrder?: number;
  packageCount?: number;
}

export interface DestinationFilters {
  page?: number;
  pageSize?: number;
  searchTerm?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}
