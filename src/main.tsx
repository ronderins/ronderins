import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import NeonReactions from './NeonReactionsPreview';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NeonReactions />
  </StrictMode>,
);
