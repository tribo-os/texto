import {listFolder} from './servico.js';

export function notebookTree(host, open) {
  let root = '';
  let version = 0;
  let current = '';

  function highlight(path) {
    current = path;
    for (const button of host.querySelectorAll('[data-note]')) {
      button.setAttribute('aria-current', String(button.dataset.note === current));
    }
  }

  async function folder(path, container, ticket) {
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Carregando…';
    container.replaceChildren(status);
    try {
      const rows = await listFolder(path);
      if (ticket !== version || !container.isConnected) return;
      const list = document.createElement('ul');
      for (const row of rows) {
        if (!row.folder && !row.name.endsWith('.md')) continue;
        const childPath = path + '/' + row.name;
        const item = document.createElement('li');
        if (row.folder) {
          const group = document.createElement('details');
          const label = document.createElement('summary');
          const children = document.createElement('div');
          label.textContent = row.name;
          group.append(label, children);
          group.addEventListener('toggle', () => {
            if (group.open && !children.hasChildNodes()) folder(childPath, children, ticket);
          });
          item.append(group);
        } else {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.note = childPath;
          button.textContent = row.name.slice(0, -3);
          button.setAttribute('aria-current', String(childPath === current));
          button.onclick = () => open(childPath);
          item.append(button);
        }
        list.append(item);
      }
      if (list.children.length) container.replaceChildren(list);
      else status.textContent = 'Nenhuma nota nesta pasta.';
    } catch (error) {
      if (ticket === version && container.isConnected) status.textContent = error.message;
    }
  }

  return {
    show(path) {
      if (path === root) return;
      root = path;
      folder(root, host, ++version);
    },
    refresh() {
      if (root) folder(root, host, ++version);
    },
    highlight
  };
}
