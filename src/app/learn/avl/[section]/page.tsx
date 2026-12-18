import { SectionPage, sectionMetadata, sectionParams } from "@/components/lesson/SectionPage";
import { SectionBody } from "../sections";

export const generateStaticParams = () => sectionParams("avl");
export const generateMetadata = ({ params }: PageProps<"/learn/avl/[section]">) => sectionMetadata("avl", params);

export default function AvlSectionPage({ params }: PageProps<"/learn/avl/[section]">) {
  return <SectionPage topic="avl" params={params} Body={SectionBody} />;
}
