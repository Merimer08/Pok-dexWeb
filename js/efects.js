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
