import { useParams, useNavigate } from "react-router-dom";
import usersData from "../data/users.json";
import UserCard from "./UserCard";
import "./UserCards.css";

export default function UserCards() {
  const { id } = useParams();
  const navigate = useNavigate();

  const users = usersData[id] || [];

  return (
    <div className="user-container">

      <button className="back-btn" onClick={() => navigate("/")}>
        Back
      </button>

      <div className="user-list">
        {users.map((user) => (
          <UserCard
            key={user.id}
            name={user.name}
            role={user.role}
            location={user.location}
            image={user.image}
          />
        ))}
      </div>

    </div>
  );
}