import { useState } from 'react';
import { SortableList } from '../../components/SortableList';
import { describeDay, formatLongDay } from '../../lib/dates';
import { focusSoon } from '../../lib/focus';
import { BackupDialog } from '../backup/BackupDialog';
import { CategoriesDialog } from '../categories/CategoriesDialog';
import { AddTaskForm } from './AddTaskForm';
import { StorageNotice } from './StorageNotice';
import { TaskDialog } from './TaskDialog';
import { TaskRow } from './TaskRow';
import { buildLists } from './taskRules';
import { TaskSection } from './TaskSection';
import { useTasks } from './tasksContext';
import { UndoToast } from './UndoToast';

export function Overview() {
  const { tasks, today, announcement, moveTask } = useTasks();
  const { undated, dated } = buildLists(tasks);
  const [openId, setOpenId] = useState<string | null>(null);
  const openTask = tasks.find((task) => task.id === openId);

  return (
    <main className="mx-auto max-w-[1216px] px-5 pt-12 pb-40 lg:px-12 lg:pt-20 lg:pb-32">
      <StorageNotice />
      <header className="mb-12">
        <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight lg:text-[56px]">
          Toutes les tâches
        </h1>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-[17px] text-accent tabular-nums first-letter:uppercase">
            {formatLongDay(today)}
          </p>
          <div className="-mx-3 flex">
            <CategoriesDialog />
            <BackupDialog />
          </div>
        </div>
      </header>

      <div className="fixed inset-x-0 bottom-0 z-10 lg:static lg:mb-16">
        <UndoToast />
        <AddTaskForm />
      </div>

      <div className="grid gap-16 lg:grid-cols-2">
        <TaskSection
          id="undated"
          title="Sans date"
          active={undated.active}
          done={undated.done}
          emptyText="Rien ici pour l’instant. Ajoutez une tâche : la date est facultative."
          onOpen={setOpenId}
        >
          {(onLeave) => (
            <SortableList
              items={undated.active}
              onMove={moveTask}
              renderRow={(task, row) => (
                <TaskRow task={task} onLeave={onLeave} onOpen={setOpenId} {...row} />
              )}
            />
          )}
        </TaskSection>

        <TaskSection
          id="dated"
          title="Datées"
          active={dated.groups.flatMap((group) => group.tasks)}
          done={dated.done}
          emptyText="Aucune tâche prévue. Ajoutez une tâche avec une date pour la voir ici."
          onOpen={setOpenId}
        >
          {(onLeave) => (
            <div className="divide-y divide-line">
              {dated.groups.map(({ day, tasks: dayTasks }) => {
                const { title, detail } = describeDay(day, today);
                return (
                  <div key={day} className="py-3 first:pt-0 sm:grid sm:grid-cols-[8rem_1fr]">
                    <h3
                      id={`day-${day}`}
                      className="flex items-baseline gap-2 py-3 sm:flex-col sm:gap-0.5 sm:py-4"
                    >
                      <span className="font-display text-lg leading-6 font-medium">{title}</span>{' '}
                      <span className="text-sm text-muted tabular-nums">{detail}</span>
                    </h3>
                    <ul aria-labelledby={`day-${day}`} className="min-w-0">
                      {dayTasks.map((task) => (
                        <TaskRow key={task.id} task={task} onLeave={onLeave} onOpen={setOpenId} />
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </TaskSection>
      </div>

      {openTask && (
        <TaskDialog
          key={openTask.id}
          task={openTask}
          onClose={(focusId) => {
            setOpenId(null);
            focusSoon(focusId);
          }}
        />
      )}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </main>
  );
}
