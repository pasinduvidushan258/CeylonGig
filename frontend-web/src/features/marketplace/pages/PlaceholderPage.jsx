export default function PlaceholderPage({ title, description }) {
  return (
    <div className="rounded-3xl border border-sky-100 bg-white p-10 text-center shadow-sm">
      <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
      <p className="mt-3 text-slate-500">{description}</p>
    </div>
  );
}