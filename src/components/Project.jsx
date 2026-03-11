import "./Project.css"

export default function Project({ id, name, date }) {
  return (
    <div className="project-card">
      <div className="project-header">
        <h3 className="project-title">Project {id}:- {name}</h3>
        <button className="view-button">view</button>
      </div>

      <div className="project-date">
        {date}
      </div>
    </div>
  )
}