import { SectionPage, sectionMetadata, sectionParams } from "@/components/lesson/SectionPage";
import { SectionBody } from "../sections";

export const generateStaticParams = () => sectionParams("btree");
export const generateMetadata = ({ params }: PageProps<"/learn/btree/[section]">) => sectionMetadata("btree", params);

export default function BTreeSectionPage({ params }: PageProps<"/learn/btree/[section]">) {
  return <SectionPage topic="btree" params={params} Body={SectionBody} />;
}
