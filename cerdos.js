document.addEventListener('DOMContentLoaded', () => {
  // --- Sesión ---
  const isLogged = localStorage.getItem('loggedIn') === 'true';
  if (!isLogged) {
    if (!location.pathname.endsWith('login.html')) {
      window.location.href = 'login.html';
      return;
    }
  }

  // --- Usuario en navbar ---
  const username = localStorage.getItem('loggedUser');
  if (username) {
    const ul = document.querySelector('.navbar .navbar-nav.ms-auto');
    if (ul) {
      let li = document.getElementById('navbarUserLi');
      if (!li) {
        li = document.createElement('li');
        li.id = 'navbarUserLi';
        li.className = 'nav-item dropdown';

        const a = document.createElement('a');
        a.id = 'navbarUserLink';
        a.className = 'nav-link dropdown-toggle text-white';
        a.href = '#';
        a.role = 'button';
        a.setAttribute('data-bs-toggle', 'dropdown');
        a.setAttribute('aria-expanded', 'false');
        a.textContent = username;

        const menu = document.createElement('ul');
        menu.className = 'dropdown-menu dropdown-menu-end';
        menu.setAttribute('aria-labelledby', 'navbarUserLink');

        const perfilLi = document.createElement('li');
        const perfilA = document.createElement('a');
        perfilA.className = 'dropdown-item';
        perfilA.href = '#';
        perfilA.textContent = 'Perfil';
        perfilLi.appendChild(perfilA);

        const divider = document.createElement('li');
        divider.innerHTML = '<hr class="dropdown-divider">';

        const logoutLi = document.createElement('li');
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'dropdown-item';
        logoutBtn.id = 'navLogoutBtn';
        logoutBtn.type = 'button';
        logoutBtn.textContent = 'Cerrar sesión';
        logoutLi.appendChild(logoutBtn);

        menu.appendChild(perfilLi);
        menu.appendChild(divider);
        menu.appendChild(logoutLi);

        li.appendChild(a);
        li.appendChild(menu);
        ul.appendChild(li);

        logoutBtn.addEventListener('click', () => {
          localStorage.removeItem('loggedIn');
          localStorage.removeItem('loggedUser');
          window.location.href = 'login.html';
        });
      } else {
        const link = li.querySelector('#navbarUserLink');
        if (link) link.textContent = username;
      }
    }
  }

  // --- Tareas desde la BD ---
  const btnAgregar = document.getElementById('btnAgregar');
  const inputTarea = document.getElementById('inputTarea');
  const listaHTML = document.getElementById('lista');
  const buscador = document.getElementById('buscador');

  // Mostrar tareas desde el servidor
  async function mostrar() {
    if (!listaHTML) return;
    const filtro = (buscador ? buscador.value : '').toLowerCase();

    try {
      const respuesta = await fetch('/api/tareas');
      const datos = await respuesta.json();
      const tareas = datos.tareas || [];

      listaHTML.innerHTML = '';
      tareas.forEach((item) => {
        if (item.que_hay_que_hacer.toLowerCase().includes(filtro)) {
          const li = document.createElement('li');
          li.className = 'list-group-item d-flex justify-content-between align-items-center';
          li.innerHTML = `<span>${item.que_hay_que_hacer}</span>`;

          const btn = document.createElement('button');
          btn.className = 'btn btn-sm btn-danger ms-3';
          btn.textContent = 'Eliminar';
          btn.addEventListener('click', () => eliminar(item.id));

          li.appendChild(btn);
          listaHTML.appendChild(li);
        }
      });
    } catch (err) {
      console.error('Error al cargar tareas:', err);
    }
  }

  // Eliminar tarea en BD
  async function eliminar(id) {
    if (confirm('¿Eliminar tarea?')) {
      try {
        await fetch(`/api/tareas/${id}`, { method: 'DELETE' });
        mostrar();
      } catch (err) {
        console.error('Error al eliminar tarea:', err);
      }
    }
  }

  // Agregar tarea en BD
  if (btnAgregar) {
    btnAgregar.addEventListener('click', async () => {
      const valor = inputTarea.value.trim();
      if (!valor) return alert('Escribe una tarea válida.');

      try {
        const respuesta = await fetch('/api/tareas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ que_hay_que_hacer: valor })
        });

        if (respuesta.ok) {
          inputTarea.value = '';
          mostrar();
        } else {
          alert('Error al guardar la tarea.');
        }
      } catch (err) {
        console.error('Error al enviar tarea:', err);
      }
    });
  }

  if (buscador) buscador.addEventListener('keyup', mostrar);

  // Cargar tareas al inicio
  mostrar();
});
