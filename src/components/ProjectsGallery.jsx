const PROJECTS = [
    {
        id: 1, name: "UserCard", date: "18/06/2025",
    },
    {
        id:2, name: "Contact Form", date:"19/06/2025"
    },
    {
        id:3, name: "Inquiry Form", date:"24/34/44"
    }
]
import Project from "./Project"

export default function ProjectsGallery() {
    return (
        <div className="gallery-container">
            {PROJECTS.map((project) => (
                <Project id={project.id} key={project.id} name={project.name} date={project.date} />
            ))}
        </div>
    );
}