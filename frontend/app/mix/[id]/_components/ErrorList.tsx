type ErrorListProps = {
  errors: string[];
  id?: string;
  title?: string;
};

/** Renders server (or local input) validation messages as an alert. */
export default function ErrorList({
  errors,
  id,
  title = "Couldn't save changes",
}: ErrorListProps) {
  if (errors.length === 0) return null;

  return (
    <div
      id={id}
      role="alert"
      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2.5 text-sm text-red-200"
    >
      <p className="font-medium text-red-100">{title}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {errors.map((message, index) => (
          <li key={`${index}-${message}`}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
