import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { matchesSignature } from "@/lib/storage/file-signature";
import { uploadMedia, deleteMedia } from "@/lib/storage/storage-service";
import { employmentEnquirySchema } from "@/lib/validations/employment-enquiry";
import { ContactEnquiry } from "@/models";
import { createNotification } from "@/services/activity";
import { emailEmploymentEnquiryNotification } from "@/services/emails";
import { generateRegistrationId } from "@/lib/ids";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_REQUEST_BYTES = 11 * 1024 * 1024;
const DOCUMENT_TYPES = new Set(["application/pdf", "image/jpeg", "image/png"]);

function response(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function formFile(formData: FormData, key: string): File | null {
  const value = formData.get(key);
  return value && typeof value !== "string" && value.size > 0 ? value : null;
}

function calculateAge(dateOfBirth: Date, now = new Date()) {
  let age = now.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const birthdayHasPassed =
    now.getUTCMonth() > dateOfBirth.getUTCMonth() ||
    (now.getUTCMonth() === dateOfBirth.getUTCMonth() &&
      now.getUTCDate() >= dateOfBirth.getUTCDate());
  if (!birthdayHasPassed) age -= 1;
  return age;
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const requestHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(origin).host === requestHost;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return response({ error: "Invalid request origin." }, 403);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return response({ error: "The total upload size must be 10 MB or less." }, 413);
  }

  const ip = await getClientIp();
  if (!rateLimit(`employment-enquiry:${ip}`, 5, 60 * 60_000).success) {
    return response({ error: "Too many attempts. Please try again later." }, 429);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return response({ error: "The submitted form could not be read." }, 400);
  }

  if (formText(formData, "website")) {
    return response({ error: "Unable to process this submission." }, 400);
  }

  const parsed = employmentEnquirySchema.safeParse({
    submissionKey: formText(formData, "submissionKey"),
    trade: formText(formData, "trade"),
    fullName: formText(formData, "fullName"),
    mobile: formText(formData, "mobile"),
    gender: formText(formData, "gender"),
    dateOfBirth: formText(formData, "dateOfBirth"),
    cityState: formText(formData, "cityState"),
    qualification: formText(formData, "qualification"),
    interestedCountry: formText(formData, "interestedCountry"),
    preferredWork: formText(formData, "preferredWork"),
    workExperience: formText(formData, "workExperience"),
    hasPassport: formText(formData, "hasPassport"),
  });
  if (!parsed.success) {
    return response({
      error: parsed.error.issues[0]?.message || "Please check the form fields.",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0] || ""), issue.message])
      ),
    }, 400);
  }

  const aadhaarFile = formFile(formData, "aadhaarFile");
  const passportFile = formFile(formData, "passportFile");
  if (passportFile && parsed.data.hasPassport === "no") {
    return response({
      error: "Upload a passport copy only when you have a passport.",
      fieldErrors: { passportFile: "Upload a passport copy only when you have a passport." },
    }, 400);
  }

  const fileBuffers = new Map<File, Buffer>();
  for (const [label, file] of [["Aadhaar", aadhaarFile], ["Passport", passportFile]] as const) {
    if (!file) continue;
    const field = label === "Aadhaar" ? "aadhaarFile" : "passportFile";
    if (file.size > MAX_FILE_BYTES) {
      return response({ error: `${label} file must be 5 MB or less.`, fieldErrors: { [field]: "File must be 5 MB or less." } }, 400);
    }
    if (!DOCUMENT_TYPES.has(file.type)) {
      return response({
        error: `${label} copy must be a PDF, JPG, or PNG file.`,
        fieldErrors: { [field]: "Choose a PDF, JPG, or PNG file." },
      }, 400);
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesSignature(buffer, file.type)) {
      return response({
        error: `${label} file contents do not match the selected file type.`,
        fieldErrors: { [field]: "File contents do not match the selected type." },
      }, 400);
    }
    fileBuffers.set(file, buffer);
  }

  try {
    await connectDB();
    const existing = await ContactEnquiry.findOne({ submissionKey: parsed.data.submissionKey })
      .select("_id applicationId")
      .lean();
    if (existing) return response({ ok: true, duplicate: true, applicationId: existing.applicationId || "" });
  } catch (error) {
    console.error("Could not check enquiry idempotency key:", error);
    return response({ error: "The enquiry service is temporarily unavailable." }, 503);
  }

  const uploadedAssetIds: string[] = [];
  let enquiryId = "";
  let applicationCode = "";
  let calculatedAge: number | undefined;

  try {
    const uploadDocument = async (file: File | null) => {
      if (!file) return undefined;
      const asset = await uploadMedia({
        buffer: fileBuffers.get(file)!,
        originalFileName: file.name,
        mimeType: file.type,
        folder: "private-enquiries",
        visibility: "private",
        allowed: DOCUMENT_TYPES,
      });
      uploadedAssetIds.push(String(asset._id));
      return asset._id;
    };

    const aadhaarAsset = await uploadDocument(aadhaarFile);
    const passportAsset = await uploadDocument(passportFile);

    const dobValue = parsed.data.dateOfBirth;
    const candidateDob = /^\d{4}-\d{2}-\d{2}$/.test(dobValue)
      ? new Date(`${dobValue}T00:00:00.000Z`)
      : undefined;
    const dob =
      candidateDob &&
      !Number.isNaN(candidateDob.getTime()) &&
      candidateDob.toISOString().slice(0, 10) === dobValue
        ? candidateDob
        : undefined;
    if (dob) {
      const age = calculateAge(dob);
      if (age >= 0 && age <= 120) calculatedAge = age;
    }

    const gender = ["male", "female", "other"].find((value) => value === parsed.data.gender);
    const workExperience = ["fresher", "experienced"].find(
      (value) => value === parsed.data.workExperience
    );
    const enquirySummary = [parsed.data.interestedCountry, parsed.data.preferredWork]
      .filter(Boolean)
      .join(": ");
    const enquiry = new ContactEnquiry({
      applicationId: generateRegistrationId("APP"),
      name: parsed.data.fullName || "Not provided",
      phone: parsed.data.mobile,
      subject: "Employment enquiry",
      message: enquirySummary
        ? `Employment enquiry for ${enquirySummary}`
        : "Employment enquiry submission",
      type: "candidate",
      enquiryKind: "employment",
      gender,
      dateOfBirth: dob,
      age: calculatedAge,
      cityState: parsed.data.cityState,
      qualification: parsed.data.qualification,
      interestedCountry: parsed.data.interestedCountry,
      trade: parsed.data.trade,
      preferredWork: parsed.data.preferredWork,
      workExperience,
      hasPassport: parsed.data.hasPassport === "yes",
      aadhaarAsset,
      passportAsset,
      submissionKey: parsed.data.submissionKey,
      status: "pending",
      statusHistory: [{ status: "pending", at: new Date() }],
    });
    await enquiry.save();
    enquiryId = String(enquiry._id);
    applicationCode = String(enquiry.applicationId || "");
  } catch (error) {
    await Promise.all(
      uploadedAssetIds.map(async (id) => {
        try {
          await deleteMedia(id);
        } catch (cleanupError) {
          console.error("Could not remove unreferenced enquiry upload:", cleanupError);
        }
      })
    );

    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      const existing = await ContactEnquiry.findOne({ submissionKey: parsed.data.submissionKey })
        .select("_id applicationId")
        .lean();
      if (existing) return response({ ok: true, duplicate: true, applicationId: existing.applicationId || "" });
    }

    console.error("Could not save employment enquiry:", error);
    return response({ error: "Your enquiry could not be saved. Please try again." }, 500);
  }

  try {
    await createNotification({
      title: "New employment enquiry",
      message: `${parsed.data.fullName || "A visitor"} submitted an employment enquiry${
        parsed.data.interestedCountry ? ` for ${parsed.data.interestedCountry}` : ""
      }.`,
      href: `/admin/applications/enquiry-${enquiryId}`,
      type: "application",
    });
  } catch (error) {
    console.error("Employment enquiry saved, but notification failed:", error);
  }

  let emailStatus: "sent" | "failed" | "not_configured" = "failed";
  try {
    const emailResults = await emailEmploymentEnquiryNotification({
      id: enquiryId,
      trade: parsed.data.trade,
      name: parsed.data.fullName,
      mobile: parsed.data.mobile,
      gender: parsed.data.gender,
      dateOfBirth: parsed.data.dateOfBirth,
      age: calculatedAge,
      cityState: parsed.data.cityState,
      qualification: parsed.data.qualification,
      interestedCountry: parsed.data.interestedCountry,
      preferredWork: parsed.data.preferredWork,
      workExperience: parsed.data.workExperience,
      hasPassport: parsed.data.hasPassport === "yes",
      hasAadhaarCopy: Boolean(aadhaarFile),
      hasPassportCopy: Boolean(passportFile),
    });
    emailStatus = emailResults.length
      ? emailResults.every((result) => result.ok)
        ? "sent"
        : "failed"
      : "not_configured";
  } catch (error) {
    console.error("Employment enquiry saved, but email notification failed:", error);
  }

  return response({ ok: true, emailStatus, applicationId: applicationCode });
}
