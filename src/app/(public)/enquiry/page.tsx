import { EnquiryForm } from "@/components/public/home/enquiry-form";
import { EnquiryPageViewTracker } from "@/components/public/enquiry-page-view-tracker";
import { io } from "next/cache";

export const metadata = {
  title: "Employment Enquiry",
  description: "Submit an employment enquiry to भारत रोजगार मंच.",
};

export default async function EnquiryPage() {
  await io();
  return (
    <>
      <EnquiryPageViewTracker />
      <EnquiryForm />
    </>
  );
}
