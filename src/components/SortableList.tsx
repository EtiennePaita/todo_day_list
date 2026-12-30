import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { CSSProperties, ReactNode, Ref } from 'react';

interface Item {
  id: string;
  title: string;
}

/** À poser sur le `<li>` de chaque ligne, dont le groupe doit s'appeler `group/row`. */
export interface SortableRowProps {
  rowRef?: Ref<HTMLLIElement>;
  style?: CSSProperties;
  lifted?: boolean;
  handle?: ReactNode;
}

interface Props<T extends Item> {
  items: T[];
  onMove: (id: string, overId: string) => void;
  renderRow: (item: T, row: SortableRowProps) => ReactNode;
}

/** Liste de tâches ou de sous-tâches réorganisable à la souris, au doigt et au clavier. */
export function SortableList<T extends Item>({ items, onMove, renderRow }: Props<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const nameOf = (id: UniqueIdentifier) => items.find((item) => item.id === id)?.title ?? '';
  const placeOf = (id: UniqueIdentifier) =>
    `position ${items.findIndex((item) => item.id === id) + 1} sur ${items.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${nameOf(active.id)} saisie, ${placeOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${nameOf(active.id)}, ${placeOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${nameOf(active.id)} déposée, ${placeOf(over.id)}.` : undefined,
    onDragCancel: ({ active }) => `Déplacement annulé. ${nameOf(active.id)} reprend sa place.`,
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Appuyez sur Espace pour saisir la ligne, sur les flèches haut et bas pour la déplacer, sur Espace pour la déposer ou sur Échap pour annuler.',
        },
      }}
      onDragEnd={({ active, over }) => {
        if (over) onMove(String(active.id), String(over.id));
      }}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <SortableRow
              key={item.id}
              item={item}
              movable={items.length > 1}
              renderRow={renderRow}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

interface RowProps<T extends Item> {
  item: T;
  movable: boolean;
  renderRow: Props<T>['renderRow'];
}

function SortableRow<T extends Item>({ item, movable, renderRow }: RowProps<T>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return renderRow(item, {
    rowRef: setNodeRef,
    style: { transform: CSS.Translate.toString(transform), transition },
    lifted: isDragging,
    handle: movable && (
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label={`Déplacer ${item.title}`}
        aria-describedby={attributes['aria-describedby']}
        aria-roledescription="élément déplaçable"
        {...listeners}
        className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-control transition hover:bg-raised hover:text-text active:cursor-grabbing pointer-fine:opacity-0 pointer-fine:group-hover/row:opacity-100 pointer-fine:focus-visible:opacity-100"
      >
        <GripVertical aria-hidden size={18} />
      </button>
    ),
  });
}
