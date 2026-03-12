import { useParams } from "react-router-dom";
import UserCards from "./UserCards";
import ContactForm from "./ContactForm";
import InquiriesTable from "./Inquiries/InquiriesTable";

const PROJECT_COMPONENTS = {
  "1": UserCards,
  "2": ContactForm,
  "3": InquiriesTable
};

export default function ProjectPage() {
  const { id } = useParams();

  const Component = PROJECT_COMPONENTS[id];

  return Component ? <Component /> : <h2>Project not found</h2>;
}