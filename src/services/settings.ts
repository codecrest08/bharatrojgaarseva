import { connectDB } from "@/lib/db/mongoose";
import { SiteSettings } from "@/models";

const corruptedHindiPrefix = "\u00e0\u00a4";

const hindiDefaultRepairs = {
  "organizationName.hi": "भारत रोजगार सेवा",
  "registration.confirmationMessage.hi": "भारत रोजगार सेवा में पंजीकरण के लिए धन्यवाद।",
  "seo.title.hi": "भारत रोजगार सेवा",
};

export async function repairLegacyHindiSettings(
  settings: NonNullable<Awaited<ReturnType<typeof SiteSettings.findOne>>>
) {
  let changed = false;

  for (const [path, correctedText] of Object.entries(hindiDefaultRepairs)) {
    const value = settings.get(path);
    if (typeof value === "string" && value.startsWith(corruptedHindiPrefix)) {
      settings.set(path, correctedText);
      changed = true;
    }
  }

  if (changed) await settings.save();
  return settings;
}

export async function getSiteSettings() {
  await connectDB();
  let settings = await SiteSettings.findOne();
  if (!settings) {
    settings = await SiteSettings.create({});
  }
  return repairLegacyHindiSettings(settings);
}
