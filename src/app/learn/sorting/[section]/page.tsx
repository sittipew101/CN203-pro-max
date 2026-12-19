import { SectionPage, sectionMetadata, sectionParams } from "@/components/lesson/SectionPage";
import { SectionBody } from "../sections";

export const generateStaticParams = () => sectionParams("sorting");
export const generateMetadata = ({ params }: PageProps<"/learn/sorting/[section]">) => sectionMetadata("sorting", params);

export default function SortingSectionPage({ params }: PageProps<"/learn/sorting/[section]">) {
  return <SectionPage topic="sorting" params={params} Body={SectionBody} />;
}
