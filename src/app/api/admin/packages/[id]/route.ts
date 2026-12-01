import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Package, PACKAGE_CATEGORIES } from "@/lib/server/models/Package";
import { requireAdmin, ok, fail, ApiError } from "@/lib/server/api-helpers";
import { makeUniqueSlug } from "@/lib/server/slug";
import { assertValidImage, deleteResource, fileToBuffer, uploadPackageImage } from "@/lib/server/cloudinary";
import { revalidatePublicSite } from "@/lib/server/revalidation";
import { MAX_PACKAGE_GALLERY_IMAGES } from "@/lib/config";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin("content_manager");
    const { id } = await params;
    await connectDB();
    const pkg = await Package.findById(id);
    if (!pkg) throw ApiError.notFound("Package not found");
    return ok(pkg);
  } catch (err) {
    return fail(err);
  }
}

const itineraryDaySchema = z.object({
  day: z.coerce.number().int(),
  title: z.string().trim().min(1),
  description: z.string().min(1),
  activities: z.array(z.string().trim()).default([]),
});

const faqSchema = z.object({
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
});

const updatePackageSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  titleHi: z.string().trim().optional(),
  destination: z.string().trim().min(1).max(100).optional(),
  destinationHi: z.string().trim().optional(),
  country: z.string().trim().optional(),
  shortDescription: z.string().trim().max(500).optional(),
  fullDescription: z.string().optional(),
  durationDays: z.coerce.number().int().min(1).optional(),
  durationNights: z.coerce.number().int().min(0).optional(),
  price: z.coerce.number().min(0).optional(),
  discountPrice: z.coerce.number().min(0).optional(),
  cabPrice: z.coerce.number().min(0).optional(),
  cabDiscountPrice: z.coerce.number().min(0).optional(),
  inclusions: z.array(z.string().trim()).optional(),
  exclusions: z.array(z.string().trim()).optional(),
  fullPackageIncludes: z.array(z.string().trim()).optional(),
  cabIncludes: z.array(z.string().trim()).optional(),
  itinerary: z.array(itineraryDaySchema).optional(),
  faqs: z.array(faqSchema).optional(),
  categories: z.array(z.enum(PACKAGE_CATEGORIES)).optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  reviewCount: z.coerce.number().int().min(0).optional(),
  featured: z.coerce.boolean().optional(),
  bestSeller: z.coerce.boolean().optional(),
  status: z.enum(["draft", "published"]).optional(),
  seoTitle: z.string().max(160).optional(),
  seoDescription: z.string().max(320).optional(),
  removedGalleryUrls: z.array(z.string()).default([]),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin("admin");
    const { id } = await params;
    await connectDB();

    const pkg = await Package.findById(id);
    if (!pkg) throw ApiError.notFound("Package not found");

    const formData = await request.formData();
    const raw = formData.get("data");
    if (!raw || typeof raw !== "string") throw new Error("Missing 'data' field");
    const { removedGalleryUrls, ...data } = updatePackageSchema.parse(JSON.parse(raw));

    // Check the gallery limit before anything is uploaded or deleted
    const galleryFiles = (formData.getAll("gallery") as File[]).filter((f) => f.size > 0);
    galleryFiles.forEach(assertValidImage);
    const removedImages = pkg.galleryImages.filter((img) => removedGalleryUrls.includes(img.url));
    const keptCount = pkg.galleryImages.length - removedImages.length;
    if (galleryFiles.length > 0 && keptCount + galleryFiles.length > MAX_PACKAGE_GALLERY_IMAGES) {
      throw ApiError.badRequest(`A package can have at most ${MAX_PACKAGE_GALLERY_IMAGES} gallery images`);
    }
    // Public ids are read now because the entries are dropped from the document below
    const removedIds = removedImages.map((img) => img.publicId).filter(Boolean);

    if (data.title && data.title !== pkg.title) {
      pkg.slug = await makeUniqueSlug(Package, data.title, id);
    }

    const coverFile = formData.get("cover") as File | null;
    if (coverFile && coverFile.size > 0) {
      assertValidImage(coverFile);
      if (pkg.coverImage?.publicId) await deleteResource(pkg.coverImage.publicId);
      pkg.coverImage = await uploadPackageImage(await fileToBuffer(coverFile));
    }

    if (removedImages.length > 0) {
      pkg.set("galleryImages", pkg.galleryImages.filter((img) => !removedGalleryUrls.includes(img.url)));
    }
    for (const file of galleryFiles) {
      pkg.galleryImages.push(await uploadPackageImage(await fileToBuffer(file)));
    }

    Object.assign(pkg, data);

    const newPrice = data.price ?? pkg.price;
    const newDiscountPrice = data.discountPrice ?? pkg.discountPrice;
    if (newDiscountPrice > 0) {
      pkg.discountPercent = Math.round(((newPrice - newDiscountPrice) / newPrice) * 100);
    } else if (data.discountPrice === 0) {
      pkg.discountPercent = 0;
    }

    await pkg.save();

    // Duplicated packages share image files, so only delete ones no package still uses
    for (const publicId of removedIds) {
      const inUse = await Package.exists({
        $or: [{ "galleryImages.publicId": publicId }, { "coverImage.publicId": publicId }],
      });
      if (!inUse) await deleteResource(publicId);
    }

    revalidatePublicSite();
    return ok(pkg, "Package updated");
  } catch (err) {
    return fail(err);
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin("admin");
    const { id } = await params;
    await connectDB();

    const pkg = await Package.findById(id);
    if (!pkg) throw ApiError.notFound("Package not found");

    if (pkg.coverImage?.publicId) await deleteResource(pkg.coverImage.publicId);
    for (const img of pkg.galleryImages) {
      if (img.publicId) await deleteResource(img.publicId);
    }

    await pkg.deleteOne();
    revalidatePublicSite();
    return ok(null, "Package deleted");
  } catch (err) {
    return fail(err);
  }
}
