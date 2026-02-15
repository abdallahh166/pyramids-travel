/** Backend uses InquiryStatus: New, InProgress, Responded, Closed */
export type InquiryStatusType = 'New' | 'InProgress' | 'Responded' | 'Closed';
/** Backend uses InquiryPriority: Low, Normal, High, Urgent (not Medium) */
export type InquiryPriorityType = 'Low' | 'Normal' | 'High' | 'Urgent';

export interface Inquiry {
  id?: number;
  fullName: string;
  email: string;
  phone: string;
  packageId?: number | null;
  packageTitleEn?: string;
  message: string;
  travelDate?: string;
  numberOfPersons?: number;
  subject?: string;
  status?: InquiryStatusType | number;
  priority?: InquiryPriorityType | number;
  adminNotes?: string;
  assignedToUserId?: number | null;
  assignedToName?: string;
  createdAt?: string;
  respondedAt?: string;
  responseMessage?: string;
}

export interface CreateInquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  message: string;
  packageId?: number | null;
  subject?: string;
  country?: string;
  travelDate?: string;
  numberOfPersons?: number;
}
