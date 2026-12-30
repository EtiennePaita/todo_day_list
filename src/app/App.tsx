import { Overview } from '../features/tasks/Overview';
import { TasksProvider } from '../features/tasks/TasksProvider';
import type { LoadResult } from '../lib/storage';

export function App({ loaded }: { loaded: LoadResult }) {
  return (
    <TasksProvider loaded={loaded}>
      <Overview />
    </TasksProvider>
  );
}
