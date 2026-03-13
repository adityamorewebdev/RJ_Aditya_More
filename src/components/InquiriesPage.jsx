import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import InquiriesTable from "./inquiries/InquiriesTable";
import styles from "./InquiriesPage.module.css";

export default function InquiriesPage() {
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.add("inquiries-dark");
    return () => {
      document.body.classList.remove("inquiries-dark");
    };
  }, []);

  const handleNavigate = () => {
    navigate("/contact-us");
  };

  return (
    <div className={styles.container}>
      <div className={styles.tableShell}>
        <div className={styles.toolbar}>
          <button onClick={handleNavigate} className={styles.contactButton}>
            Contact Us
          </button>
        </div>
        <InquiriesTable />
      </div>
    </div>
  );
}
