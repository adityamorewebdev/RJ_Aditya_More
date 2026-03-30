const PROJECTS = [
    {
        id: 1, name: "UserCard", date: "18/06/2025",
    },
    {
        id:2, name: "Contact Form", date:"19/06/2025"
    },
    {
        id:3, name: "Register & Login", date:"23/06/2025"
    },
    {
        id:4, name:"Real-Time Chat & Messaging System",date:"24/06/2025"
    },
    {
        id:5, name:"RewardHub", date:"30/03/2026"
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