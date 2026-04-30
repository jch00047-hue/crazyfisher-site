import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Btn, Card, Field, PageHeader, inputClass } from "./AdminUI";

type Game = { id: string; name: string; tag: string; order: number };

export function GamesTab() {
  const qc = useQueryClient();
  const { data: games = [] } = useQuery({
    queryKey: ["admin", "games"],
    queryFn: () => api<Game[]>("/api/admin/games"),
  });
  const [draft, setDraft] = useState({ name: "", tag: "" });

  const create = useMutation({
    mutationFn: (g: { name: string; tag: string; order: number }) =>
      api("/api/admin/games", { method: "POST", body: JSON.stringify(g) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "games"] });
      qc.invalidateQueries({ queryKey: ["games"] });
      toast.success("Game added.");
      setDraft({ name: "", tag: "" });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const del = useMutation({
    mutationFn: (id: string) => api(`/api/admin/games/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "games"] });
      qc.invalidateQueries({ queryKey: ["games"] });
      toast.success("Removed.");
    },
  });

  const reorder = useMutation({
    mutationFn: (rows: { id: string; order: number }[]) =>
      api("/api/admin/games/reorder", { method: "POST", body: JSON.stringify(rows) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["games"] }),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIdx = games.findIndex((g) => g.id === active.id);
    const newIdx = games.findIndex((g) => g.id === over.id);
    const next = arrayMove(games, oldIdx, newIdx).map((g, i) => ({ ...g, order: i }));
    qc.setQueryData(["admin", "games"], next);
    reorder.mutate(next.map(({ id, order }) => ({ id, order })));
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Games" subtitle="Drag to reorder. Updates the public rotation." />
      <Card className="mb-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.name || !draft.tag) return;
            create.mutate({ ...draft, order: games.length });
          }}
          className="grid md:grid-cols-[1fr_1fr_auto] gap-3 items-end"
        >
          <Field label="Game name">
            <input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className={inputClass}
              placeholder="Escape from Tarkov"
            />
          </Field>
          <Field label="Tag">
            <input
              value={draft.tag}
              onChange={(e) => setDraft({ ...draft, tag: e.target.value })}
              className={inputClass}
              placeholder="extraction"
            />
          </Field>
          <Btn type="submit"><Plus className="w-4 h-4" />Add</Btn>
        </form>
      </Card>
      <Card>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={games.map((g) => g.id)} strategy={verticalListSortingStrategy}>
            <ul className="divide-y divide-edge">
              {games.map((g) => (
                <Sortable key={g.id} game={g} onDelete={() => del.mutate(g.id)} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
        {!games.length && (
          <div className="py-12 text-center text-white/40 text-sm">No games yet.</div>
        )}
      </Card>
    </div>
  );
}

function Sortable({ game, onDelete }: { game: Game; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: game.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  return (
    <li ref={setNodeRef} style={style} className="py-3 flex items-center gap-3">
      <button
        {...attributes}
        {...listeners}
        className="text-white/40 hover:text-toxic cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1">
        <div className="font-display font-bold uppercase">{game.name}</div>
        <div className="text-xs text-white/40 uppercase tracking-widest">{game.tag}</div>
      </div>
      <button onClick={onDelete} className="text-red-400/80 hover:text-red-400">
        <Trash2 className="w-4 h-4" />
      </button>
    </li>
  );
}
