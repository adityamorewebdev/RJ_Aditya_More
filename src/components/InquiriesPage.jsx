import { useNavigate } from "react-router-dom";
import InquiriesTable from "./inquiries/InquiriesTable";
import styles from "./InquiriesPage.module.css";

export default function InquiriesPage() {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate("/contact-us");
  };

  return (
    <div className={styles.container}>
      <button onClick={handleNavigate} className={styles.contactButton}>
        Contact Us
      </button>
      <InquiriesTable />
    </div>
  );
}