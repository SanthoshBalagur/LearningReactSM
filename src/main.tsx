import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'sc-nitro-ui-web/dist/global.css';
import './index.scss';
import App from './App';
import { Provider } from 'react-redux';
import { store } from './store/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
