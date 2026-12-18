import { SectionPage, sectionMetadata, sectionParams } from "@/components/lesson/SectionPage";
import { SectionBody } from "../sections";

export const generateStaticParams = () => sectionParams("heap");
export const generateMetadata = ({ params }: PageProps<"/learn/heap/[section]">) => sectionMetadata("heap", params);

export default function HeapSectionPage({ params }: PageProps<"/learn/heap/[section]">) {
  return <SectionPage topic="heap" params={params} Body={SectionBody} />;
}
