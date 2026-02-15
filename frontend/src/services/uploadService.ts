import { api } from './api';
import { toast } from 'sonner';
import type { ApiResponse } from '@/types/api.types';

interface FileUploadResponse {
  success: boolean;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  message: string;
}

export const uploadService = {
  /**
   * Upload a single image file (backend: POST /api/v1/files/upload-image)
   * @param file File object from input
   * @returns Promise with uploaded file URL and details (unwrap from ApiResponse)
   */
  uploadImage: async (file: File): Promise<FileUploadResponse> => {
    if (!file) {
      throw new Error('No file provided');
    }

    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      throw new Error('File size exceeds 5MB limit');
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed');
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post<unknown, ApiResponse<FileUploadResponse>>(
        '/files/upload-image',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.success && response.data) {
        toast.success('Image uploaded successfully');
        return response.data;
      }
      throw new Error(response.message || 'Upload failed');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      const message = err.response?.data?.message ?? err.message ?? 'Failed to upload image';
      toast.error(message);
      throw new Error(message);
    }
  },

  /**
   * Delete an uploaded image file
   * @param fileName The filename to delete
   */
  deleteImage: async (fileName: string): Promise<void> => {
    if (!fileName) {
      throw new Error('File name is required');
    }

    try {
      await api.delete('/files/delete-image', {
        params: { fileName },
      });
      toast.success('Image deleted successfully');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      const message = err.response?.data?.message ?? err.message ?? 'Failed to delete image';
      toast.error(message);
      throw new Error(message);
    }
  },

  /**
   * Upload multiple images in sequence
   * @param files Array of File objects
   * @returns Promise with array of upload results
   */
  uploadMultipleImages: async (files: File[]): Promise<FileUploadResponse[]> => {
    const results: FileUploadResponse[] = [];

    for (const file of files) {
      try {
        const result = await uploadService.uploadImage(file);
        results.push(result);
      } catch (error) {
        console.error(`Failed to upload ${file.name}:`, error);
        // Continue with next file instead of failing completely
      }
    }

    if (results.length === 0) {
      throw new Error('No images were uploaded successfully');
    }

    return results;
  },
};
