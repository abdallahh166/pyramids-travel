using System;
using Microsoft.EntityFrameworkCore;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Enums;

namespace PyramidsTravel.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Package> Packages { get; set; }
        public DbSet<Destination> Destinations { get; set; }
        public DbSet<PackageDestination> PackageDestinations { get; set; }
        public DbSet<PackageImage> PackageImages { get; set; }
        public DbSet<Inquiry> Inquiries { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<SystemSettings> SystemSettings { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Package Configuration
            modelBuilder.Entity<Package>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Price).HasColumnType("decimal(18,2)");
                entity.Property(e => e.OriginalPrice).HasColumnType("decimal(18,2)");
                entity.HasIndex(e => e.SlugEn);
                entity.HasIndex(e => e.SlugAr);
                entity.HasIndex(e => e.IsActive);
                entity.HasIndex(e => e.IsFeatured);
                entity.HasIndex(e => e.IsDeleted);
                entity.HasQueryFilter(p => !p.IsDeleted);  // Soft delete - exclude deleted from queries
            });

            // Destination Configuration
            modelBuilder.Entity<Destination>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.IsActive);
            });

            // Many-to-Many: Package <-> Destination
            modelBuilder.Entity<PackageDestination>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => new { e.PackageId, e.DestinationId }).IsUnique();
                
                entity.HasOne(pd => pd.Package)
                    .WithMany(p => p.PackageDestinations)
                    .HasForeignKey(pd => pd.PackageId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(pd => pd.Destination)
                    .WithMany(d => d.PackageDestinations)
                    .HasForeignKey(pd => pd.DestinationId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // PackageImage Configuration
            modelBuilder.Entity<PackageImage>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(pi => pi.Package)
                    .WithMany(p => p.Images)
                    .HasForeignKey(pi => pi.PackageId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Inquiry Configuration
            modelBuilder.Entity<Inquiry>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Status);
                entity.HasIndex(e => e.CreatedAt);
                entity.HasIndex(e => e.AssignedToUserId);

                entity.HasOne(i => i.Package)
                    .WithMany(p => p.Inquiries)
                    .HasForeignKey(i => i.PackageId)
                    .OnDelete(DeleteBehavior.SetNull);

                entity.HasOne(i => i.AssignedTo)
                    .WithMany(u => u.AssignedInquiries)
                    .HasForeignKey(i => i.AssignedToUserId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // User Configuration
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Username).IsUnique();
                entity.HasIndex(e => e.Email).IsUnique();
            });

            // SystemSettings Configuration
            modelBuilder.Entity<SystemSettings>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.SettingKey).IsUnique();
            });

            // AuditLog Configuration
            modelBuilder.Entity<AuditLog>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.UserId);
                entity.HasIndex(e => e.EntityType);
                entity.HasIndex(e => e.CreatedAt);
                
                entity.HasOne(a => a.User)
                    .WithMany()
                    .HasForeignKey(a => a.UserId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // Seed Default Admin
            modelBuilder.Entity<User>().HasData(new User
            {
                Id = 1,
                Username = "admin",
                Email = "admin@pyramidstravel.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                FullName = "System Administrator",
                Role = UserRole.SuperAdmin,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            });
        }
    }
}
