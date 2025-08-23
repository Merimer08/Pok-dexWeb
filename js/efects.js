// Helper: genera un número aleatorio en un rango
const rand = (min, max) => Math.random() * (max - min) + min;

// Helper: crea y añade múltiples elementos <div>
// Esencial para efectos como burbujas, chispas, etc.
function appendMany(parent, count, className, styleFn) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = className;
    if (styleFn) el.style.cssText = styleFn(i);
    parent.appendChild(el);
  }
}
// Helper para actualizar el color del scrollbar dinámicamente
function updateScrollbarColor(color) {
    // Primero, busca y elimina un estilo de scrollbar anterior si existe
    const oldStyle = document.getElementById('dynamic-scrollbar-style');
    if (oldStyle) {
        oldStyle.remove();
    }

    // Crea una nueva etiqueta <style>
    const style = document.createElement('style');
    style.id = 'dynamic-scrollbar-style'; // Le damos un ID para encontrarla después

    // Define las reglas CSS con el color del Pokémon
    style.innerHTML = `
        .modal::-webkit-scrollbar-thumb {
            background-color: ${color};
            border-radius: 4px;
            border: 2px solid var(--bg-color);
        }
        .modal {
            scrollbar-color: ${color} var(--bg-color);
        }
    `;

    // Añade la nueva etiqueta <style> al <head> del documento
    document.head.appendChild(style);
}
