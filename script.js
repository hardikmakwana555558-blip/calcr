// Simple calculator logic
document.addEventListener('DOMContentLoaded', () => {
  const display = document.getElementById('display');
  const buttons = document.querySelectorAll('.btn');

  // helpers
  const setDisplay = (v) => display.value = String(v);
  const appendToDisplay = (v) => {
    if (display.value === '0' && v !== '.') setDisplay(v);
    else setDisplay(display.value + v);
  };

  const clear = () => setDisplay('0');
  const backspace = () => {
    if (display.value.length <= 1) setDisplay('0');
    else setDisplay(display.value.slice(0, -1));
  };

  // sanitize and evaluate expression
  function evaluateExpression(input) {
    // Replace display operators with JS operators
    const expr = input.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

    // Allow only digits, parentheses, operators, decimal point and spaces
    if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
      throw new Error('Invalid characters in expression');
    }

    // Prevent accidental leading operators like "**" or multiple consecutive operators
    // A simple approach: replace repeated operators (except unary minus) where possible
    // Use Function for evaluation (safer than eval in that it creates isolated scope)
    const fn = new Function('"use strict"; return (' + expr + ')');
    const result = fn();

    if (typeof result === 'number' && !Number.isFinite(result)) {
      throw new Error('Math error');
    }

    // Trim trailing .0
    return (Math.round((result + Number.EPSILON) * 1e12) / 1e12).toString();
  }

  // button clicks
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const value = btn.dataset.value;

      if (action === 'clear') return clear();
      if (action === 'backspace') return backspace();
      if (action === 'equals') {
        try {
          const out = evaluateExpression(display.value);
          setDisplay(out);
        } catch (err) {
          setDisplay('Error');
          setTimeout(clear, 1200);
        }
        return;
      }

      // value buttons (numbers, operators, parentheses, dot)
      appendToDisplay(value);
    });
  });

  // keyboard support
  window.addEventListener('keydown', (ev) => {
    const key = ev.key;

    if ((/^[0-9]$/).test(key)) {
      appendToDisplay(key);
      ev.preventDefault();
      return;
    }

    if (key === '.' ) { appendToDisplay('.'); ev.preventDefault(); return; }
    if (key === '+' || key === '-' || key === '*' || key === '/') {
      // map * -> × and / -> ÷ for display friendliness, store actual char
      const map = { '*': '×', '/': '÷' };
      appendToDisplay(map[key] || key);
      ev.preventDefault();
      return;
    }

    if (key === 'Enter' || key === '=') {
      try {
        const out = evaluateExpression(display.value);
        setDisplay(out);
      } catch (err) {
        setDisplay('Error');
        setTimeout(clear, 1200);
      }
      ev.preventDefault();
      return;
    }

    if (key === 'Backspace') {
      backspace();
      ev.preventDefault();
      return;
    }

    if (key === 'Escape' || key.toLowerCase() === 'c') {
      clear();
      ev.preventDefault();
      return;
    }

    if (key === '(' || key === ')') {
      appendToDisplay(key);
      ev.preventDefault();
      return;
    }
  });

  // Initialize: show 0
  clear();
});