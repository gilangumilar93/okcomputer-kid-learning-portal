import type { FamilyKid } from "@/hooks/useFamilyKids";

export function ChildSelector({
  kids,
  activeKid,
  onChange,
  label = "Learning for",
}: {
  kids: FamilyKid[];
  activeKid: FamilyKid | undefined;
  onChange: (kidId: number) => void;
  label?: string;
}) {
  if (!kids.length) return <p className="text-sm text-muted-foreground">Add a child profile to start learning.</p>;

  return (
    <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
      <span>{label}</span>
      <select
        className="min-h-11 rounded-md border border-input bg-background px-3 py-2 text-base"
        aria-label={label}
        value={activeKid?.id ?? ""}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {kids.map((kid) => (
          <option key={kid.id} value={kid.id}>{kid.avatar} {kid.name}</option>
        ))}
      </select>
    </label>
  );
}
