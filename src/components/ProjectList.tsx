import Link from "next/link";
import { projects } from "@/content/projects";

// Status is written in the badge; the colour only repeats it.
const statusStyle = {
  "Case study": "bg-ink text-paper",
  "Live tool": "bg-tint text-ink",
  "In progress": "bg-accent text-surface",
};

export function ProjectList() {
  return (
    <ul className="measure mt-8 space-y-10">
      {projects.map((project) => (
        <li
          key={project.title}
          className="box box-raised p-5 sm:p-6"
        >
          <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-bold">
            {project.title}
            <span
              className={`border border-ink px-2 py-0.5 text-sm font-bold ${statusStyle[project.status]}`}
            >
              {project.status}
            </span>
          </h3>
          <p className="mt-2">{project.summary}</p>
          {project.stack && (
            <p className="mt-1 text-base text-muted">
              Built with {project.stack}.
            </p>
          )}
          {project.link && (
            <p className="mt-3">
              <Link href={project.link.href} className="font-bold">
                {project.link.label}
              </Link>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
