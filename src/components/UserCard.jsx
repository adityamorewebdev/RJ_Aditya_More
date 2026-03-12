import "./UserCard.css";

export default function UserCard({ name, role, location, image }) {
  return (
    <div className="user-card">

      <img src={image} alt={name} className="user-image" />

      <div className="user-info">
        <h3>{name}</h3>
        <p>{role}</p>
        <p className="location">{location}</p>
      </div>

    </div>
  );
}