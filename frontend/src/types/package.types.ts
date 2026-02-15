// List view DTO (matches backend PackageListDto)
export interface PackageListItem {
  id: number;
  titleEn: string;
  titleAr: string;
  price: number;
  originalPrice?: number | null;
  currency: string;
  durationDays: number;
  durationNights: number;
  mainImageUrl?: string;
  isFeatured: boolean;
  discountPercentage: number;
  packageType?: string;
  slugEn: string;
  slugAr: string;
  destinationNames: string[];
}

// Admin list view (extends list with admin-specific fields)
// Note: Backend returns PackageListDto, we add isActive locally or fetch details
export interface AdminPackageListItem extends PackageListItem {
  isActive?: boolean;
  viewCount?: number;
}

// Detail view DTO (matches backend PackageDetailDto)
export interface Package {
  id: number;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  price: number;
  originalPrice?: number | null;
  currency: string;
  durationDays: number;
  durationNights: number;
  discountPercentage: number;
  
  mainImageUrl?: string;
  maxPersons?: number;
  minPersons: number;
  difficultyLevel?: string;
  packageType?: string;
  
  metaTitleAr: string;
  metaTitleEn: string;
  metaDescriptionAr: string;
  metaDescriptionEn: string;
  
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  
  images: PackageImage[];
  destinations: Destination[];
  
  includesEn: string[];
  includesAr: string[];
  excludesEn: string[];
  excludesAr: string[];
  itineraryEn: ItineraryDay[];
  itineraryAr: ItineraryDay[];
  
  viewCount: number;
  createdAt: string;
}

export interface PackageImage {
  id?: number;
  imageUrl: string;
  altTextAr?: string;
  altTextEn?: string;
  displayOrder?: number;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  description: string;
  activities: string[];
  imageUrl?: string;
}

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

export interface PackageFilters {
  page?: number;
  pageSize?: number;
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  packageType?: string;
  durationFilter?: string;
  isFeatured?: boolean;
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
