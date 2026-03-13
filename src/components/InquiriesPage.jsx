import { useNavigate } from "react-router-dom";
import InquiriesTable from "./inquiries/InquiriesTable";

export default function InquiriesPage() {
    const navigate = useNavigate();

    const handleNavigate = () => {
        navigate("/contact-us");
    };

    return (
        <>
            <button onClick={handleNavigate}>
                Go to New Page
            </button>
            <InquiriesTable />
        </>
    );
}