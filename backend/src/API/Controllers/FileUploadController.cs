using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Logging;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.API.Controllers
{
    [ApiController]
    [Route("api/v1/files")]
    public class FileUploadController : ControllerBase
    {
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly ILogger<FileUploadController> _logger;

        // Allowed image extensions
        private readonly string[] _allowedExtensions = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        private const long MaxFileSize = 5 * 1024 * 1024; // 5 MB
        private const string UploadFolderName = "uploads/images";

        public FileUploadController(
            IWebHostEnvironment webHostEnvironment,
            ILogger<FileUploadController> logger)
        {
            _webHostEnvironment = webHostEnvironment;
            _logger = logger;
        }

        /// <summary>
        /// Upload a package image file
        /// </summary>
        [HttpPost("upload-image")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(FileUploadResponse), 200)]
        [ProducesResponseType(400)]
        [ProducesResponseType(401)]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            try
            {
                // Validation
                if (file == null || file.Length == 0)
                    return BadRequest(new { message = "No file uploaded" });

                if (file.Length > MaxFileSize)
                    return BadRequest(new { message = $"File size exceeds maximum allowed size of {MaxFileSize / (1024 * 1024)} MB" });

                var fileExtension = Path.GetExtension(file.FileName).ToLower();
                if (!_allowedExtensions.Contains(fileExtension))
                    return BadRequest(new { message = $"File type not allowed. Allowed types: {string.Join(", ", _allowedExtensions)}" });

                // Create uploads directory if it doesn't exist
                var uploadsPath = Path.Combine(_webHostEnvironment.WebRootPath ?? _webHostEnvironment.ContentRootPath, UploadFolderName);
                if (!Directory.Exists(uploadsPath))
                    Directory.CreateDirectory(uploadsPath);

                // Generate unique filename
                var fileName = $"{Guid.NewGuid()}{fileExtension}";
                var filePath = Path.Combine(uploadsPath, fileName);

                // Save file
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                // Return relative URL path
                var fileUrl = $"/uploads/images/{fileName}";

                _logger.LogInformation($"File uploaded successfully: {fileName}");

                var response = new FileUploadResponse
                {
                    Success = true,
                    FileUrl = fileUrl,
                    FileName = fileName,
                    FileSize = file.Length,
                    Message = "File uploaded successfully"
                };

                return Ok(ApiResponse<FileUploadResponse>.SuccessResult(response));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading file");
                return StatusCode(500, ApiResponse<FileUploadResponse>
                    .ErrorResult("An error occurred while uploading the file"));
            }
        }

        /// <summary>
        /// Delete an uploaded image file
        /// </summary>
        [HttpDelete("delete-image")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(200)]
        [ProducesResponseType(404)]
        [ProducesResponseType(401)]
        public IActionResult DeleteImage([FromQuery] string fileName)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(fileName))
                    return BadRequest(ApiResponse<object>.ErrorResult("File name is required"));

                var uploadsPath = Path.Combine(_webHostEnvironment.WebRootPath ?? _webHostEnvironment.ContentRootPath, UploadFolderName);
                var filePath = Path.Combine(uploadsPath, fileName);

                if (!System.IO.File.Exists(filePath))
                    return NotFound(ApiResponse<object>.ErrorResult("File not found"));

                // Security check: ensure the file is within the uploads directory
                var fullPath = Path.GetFullPath(filePath);
                var fullUploadsPath = Path.GetFullPath(uploadsPath);
                if (!fullPath.StartsWith(fullUploadsPath))
                    return Forbid();

                System.IO.File.Delete(filePath);

                _logger.LogInformation($"File deleted successfully: {fileName}");

                return Ok(ApiResponse<object>.SuccessResult(new { message = "File deleted successfully" }));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting file");
                return StatusCode(500, ApiResponse<object>.ErrorResult("An error occurred while deleting the file"));
            }
        }
    }

    public class FileUploadResponse
    {
        public bool Success { get; set; }
        public string FileUrl { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
        public long FileSize { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
