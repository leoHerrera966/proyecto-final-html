document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('comentarioForm');
  const input = document.getElementById('comentarioInput');
  const lista = document.getElementById('comentariosList');

  // --- Enviar comentario ---
  form.addEventListener('submit', (e) => {
    e.preventDefault(); // evita recargar la página

    const texto = input.value.trim();
    if (!texto) {
      alert('Escribe un comentario');
      return;
    }

    fetch('/api/comentarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto })
    })
    .then(res => res.json())
    .then(data => {
      if (data.ok) {
        const li = document.createElement('li');
        li.textContent = data.comentario.texto;
        lista.appendChild(li);
        input.value = '';
      } else {
        alert('Error: ' + data.message);
      }
    })
    .catch(err => console.error('Error al enviar comentario:', err));
  });

  // --- Cargar comentarios al inicio ---
  fetch('/api/comentarios')
    .then(res => res.json())
    .then(data => {
      if (data.ok) {
        data.comentarios.forEach(c => {
          const li = document.createElement('li');
          li.textContent = c.texto;
          lista.appendChild(li);
        });
      }
    })
    .catch(err => console.error('Error al cargar comentarios:', err));
});
