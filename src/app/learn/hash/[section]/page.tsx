import { SectionPage, sectionMetadata, sectionParams } from "@/components/lesson/SectionPage";
import { SectionBody } from "../sections";

export const generateStaticParams = () => sectionParams("hash");
export const generateMetadata = ({ params }: PageProps<"/learn/hash/[section]">) => sectionMetadata("hash", params);

export default function HashSectionPage({ params }: PageProps<"/learn/hash/[section]">) {
  return <SectionPage topic="hash" params={params} Body={SectionBody} />;
}
