import {readLocale, t} from './i18n';

import {createElement} from 'react';
import {createRoot} from 'react-dom/client';

import './ui/styles.css';

const rootNode = document.getElementById('page-root');
if (rootNode) {
  document.documentElement.lang = readLocale();
  const root = createRoot(rootNode);
  root.render(createElement('div', {className: 'app-loading', role: 'status'}, t('Loading Flux Studio…')));
  void import('./App')
    .then(({App}) => root.render(createElement(App)))
    .catch(() =>
      root.render(
        createElement(
          'div',
          {className: 'app-loading', role: 'alert'},
          t('Editor could not be loaded. Reload to retry.'),
        ),
      ),
    );
}
