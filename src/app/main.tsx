import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadData } from '../lib/storage';
import { App } from './App';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

// Lu hors de React : une donnée illisible est copiée, ce qui ne doit arriver qu'une fois.
const loaded = loadData();

createRoot(root).render(
  <StrictMode>
    <App loaded={loaded} />
  </StrictMode>,
);
