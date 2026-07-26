"use client";

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { X } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png"];

// A page is either an existing image (url only, kept on save) or a newly added
// file (url is an object preview). `file === undefined` marks an existing page.
export type PageImage = { id: string; url: string; file?: File };

let counter = 0;
const nextId = () => `pg-${counter++}`;

// Build the initial page list from existing image urls (for editing).
export const pagesFromUrls = (urls: string[]): PageImage[] =>
  urls.map((url) => ({ id: nextId(), url }));

// A single draggable page tile. Dragging anywhere on the image reorders it;
// the X button removes it (its pointer-down is stopped so it doesn't start a
// drag).
const SortablePage = ({
  page,
  index,
  onRemove,
}: {
  page: PageImage;
  index: number;
  onRemove: () => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative aspect-[3/4] cursor-grab touch-none overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 active:cursor-grabbing ${
        isDragging ? "z-10 opacity-60 shadow-lg" : ""
      }`}
    >
      <Image
        src={page.url}
        alt={`Хуудас ${index + 1}`}
        fill
        sizes="160px"
        className="pointer-events-none object-cover"
        unoptimized
      />
      <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[11px] font-semibold text-white">
        {index + 1}
      </span>
      <button
        type="button"
        // Stop the pointer-down from starting a drag so the click registers.
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onRemove}
        aria-label={`Хуудас ${index + 1} устгах`}
        className="absolute right-1 top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
      >
        <X size={13} aria-hidden />
      </button>
    </div>
  );
};

// Multi-image picker for chapter pages: add many at once, preview as a grid,
// drag to reorder, remove individually. Order in the array is the page order
// saved to the DB. Parent owns the list via `value`/`onChange`. Existing pages
// (no `file`) and new uploads coexist; the parent splits them on submit.
export const MultiImageUpload = ({
  value,
  onChange,
}: {
  value: PageImage[];
  onChange: (pages: PageImage[]) => void;
}) => {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);

  // Require a small drag distance so taps still register as clicks (X button).
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const add = (files: FileList | null) => {
    setError(null);
    if (!files?.length) return;

    const valid: PageImage[] = [];
    for (const file of Array.from(files)) {
      if (!ACCEPTED.includes(file.type)) {
        setError("Зөвхөн JPG, JPEG, PNG форматыг зөвшөөрнө.");
        continue;
      }
      valid.push({ id: nextId(), file, url: URL.createObjectURL(file) });
    }
    onChange([...value, ...valid]);
  };

  const remove = (id: string) => onChange(value.filter((p) => p.id !== id));

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = value.findIndex((p) => p.id === active.id);
    const to = value.findIndex((p) => p.id === over.id);
    if (from === -1 || to === -1) return;
    onChange(arrayMove(value, from, to));
  };

  return (
    <div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={value.map((p) => p.id)}
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {value.map((page, index) => (
              <SortablePage
                key={page.id}
                page={page}
                index={index}
                onRemove={() => remove(page.id)}
              />
            ))}

            <label
              htmlFor={inputId}
              className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-400 hover:border-neutral-400"
            >
              <span className="text-2xl leading-none">+</span>
              Хуудас нэмэх
            </label>
          </div>
        </SortableContext>
      </DndContext>

      <input
        id={inputId}
        type="file"
        accept={ACCEPTED.join(",")}
        multiple
        className="sr-only"
        onChange={(e) => add(e.target.files)}
      />

      <p className="mt-2 text-xs text-neutral-400">
        Зургийг чирж дараалал солино уу. Урт webtoon зургийг шууд оруулж болно —
        хэт өндөр бол автоматаар хэсэг болгон хуваагдана.
      </p>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
};
