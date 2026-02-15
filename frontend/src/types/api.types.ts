export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  /** Field-level validation errors (camelCase keys). */
  validationErrors?: Record<string, string[]>;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: string[];
  validationErrors?: Record<string, string[]>;
}
