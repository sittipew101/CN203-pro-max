import { SectionPage, sectionMetadata, sectionParams } from "@/components/lesson/SectionPage";
import { SectionBody } from "../sections";

export const generateStaticParams = () => sectionParams("tree-234");
export const generateMetadata = ({ params }: PageProps<"/learn/tree-234/[section]">) => sectionMetadata("tree-234", params);

export default function Tree234SectionPage({ params }: PageProps<"/learn/tree-234/[section]">) {
  return <SectionPage topic="tree-234" params={params} Body={SectionBody} />;
}
