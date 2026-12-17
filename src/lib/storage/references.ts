import mongoose from "mongoose";
import "@/models";
import { connectDB } from "@/lib/db/mongoose";

/** Every model field that can hold a media URL. */
const URL_FIELDS: Record<string, string[]> = {
  Banner: ["desktopImageUrl", "mobileImageUrl"],
  Event: ["bannerUrl", "cityImageUrl"],
  Company: ["logoUrl", "coverImageUrl"],
  Partner: ["logoUrl"],
  TeamMember: ["photoUrl"],
  GalleryAlbum: ["coverImageUrl"],
  GalleryMedia: ["url"],
  MediaArticle: ["featuredImageUrl"],
  Testimonial: ["photoUrl"],
  TrainingProgram: ["imageUrl"],
  SiteSettings: ["logoUrl", "faviconUrl", "seo.ogImage"],
};

export async function countMediaReferences(asset: { _id: unknown; url?: string }) {
  await connectDB();
  let total = 0;
  if (asset.url) {
    for (const [name, fields] of Object.entries(URL_FIELDS)) {
      const model = mongoose.models[name];
      if (!model) continue;
      total += await model.countDocuments({ $or: fields.map((f) => ({ [f]: asset.url })) });
    }
  }
  const Job = mongoose.models.Job;
  if (Job) {
    total += await Job.countDocuments({
      $or: [
        { imageAsset: asset._id },
        ...(asset.url ? [{ imageUrl: asset.url, imageAsset: { $ne: asset._id } }] : []),
      ],
    });
  }
  const Candidate = mongoose.models.Candidate;
  if (Candidate) total += await Candidate.countDocuments({ resumeAsset: asset._id });
  const Event = mongoose.models.Event;
  if (Event) total += await Event.countDocuments({ bannerAsset: asset._id });
  const ContactEnquiry = mongoose.models.ContactEnquiry;
  if (ContactEnquiry) {
    total += await ContactEnquiry.countDocuments({
      $or: [{ aadhaarAsset: asset._id }, { passportAsset: asset._id }],
    });
  }
  return total;
}
