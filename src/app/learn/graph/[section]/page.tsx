import { SectionPage, sectionMetadata, sectionParams } from "@/components/lesson/SectionPage";
import { SectionBody } from "../sections";

export const generateStaticParams = () => sectionParams("graph");
export const generateMetadata = ({ params }: PageProps<"/learn/graph/[section]">) => sectionMetadata("graph", params);

export default function GraphSectionPage({ params }: PageProps<"/learn/graph/[section]">) {
  return <SectionPage topic="graph" params={params} Body={SectionBody} />;
}
