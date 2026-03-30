import { useNavigate } from 'react-router-dom';
import "./Project.css"

export default function Project({ id, name, date }) {
  const navigate = useNavigate();

  const handleView = () => {
    if (id === 5) {
      window.open('http://localhost:5174', '_blank');
      return;
    }
    navigate(`/project/${id}`);
  };

  return (
    <div className="project-card">
      <div className="project-header">
        <h3 className="project-title">Project {id}:- {name}</h3>
        <button className="view-button" onClick={handleView}>view</button>
      </div>
      <div className="project-date">{date}</div>
    </div>
  )
}