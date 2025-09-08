document.addEventListener('DOMContentLoaded', () => {
  const buttonInput = document.querySelectorAll('.button');
  const input = document.getElementById('input');       // actual <input>
  const equal = document.getElementById('equals');
  const clear = document.getElementById('clear');
  const erase = document.getElementById('erase');      // may be null if not present
  const percentageBtn = document.getElementById('percentage');
  const historyContent = document.getElementById('historyContent');

  // Append button values to the input (skip =, C, %, erase)
  buttonInput.forEach((el) => {
    el.addEventListener('click', () => {
      if (el === equal) return;
      if (el === clear) return;
      if (el === erase) return;
      if (el === percentageBtn) return;
      input.value += el.value;
    });
  });

  // Clear
  clear.addEventListener('click', () => input.value = '');

  // Erase (backspace) — remove last char
  if (erase) {
    erase.addEventListener('click', () => {
      input.value = input.value.slice(0, -1);
    });
  }

  // ---- Percent handler ----
  function handlePercent() {
    const expr = input.value.trim();
    if (!expr) return;

    // Case A: expression ends with number and there's an operator before it: "prev op curr"
    // We'll match: (any chars)(operator)(numberAtEnd)
    const re = /^(.+?)([+\-*/])([0-9]*\.?[0-9]+)$/;
    const m = expr.match(re);

    if (m) {
      const leftExpr = m[1];       // could be complex like "100*2" or just "200"
      const op = m[2];             // + - * /
      const currStr = m[3];        // trailing number (as string)
      // find the last number in leftExpr (we need a numeric base for %)
      const prevNumMatch = leftExpr.match(/([0-9]*\.?[0-9]+)\s*$/);
      const prevNum = prevNumMatch ? parseFloat(prevNumMatch[1]) : NaN;

      const curr = parseFloat(currStr);
      if (!isNaN(prevNum)) {
        // percent relative to prevNum
        const percentValue = (prevNum * curr) / 100;
        // Replace the trailing curr with percentValue
        input.value = leftExpr + op + percentValue;
        return;
      }
      // fallback: if we can't find prev number, just divide curr by 100
      input.value = expr.replace(currStr, (curr / 100).toString());
      return;
    }

    // Case B: no operator — treat whole value as number: divide by 100
    const onlyNumberMatch = expr.match(/^([0-9]*\.?[0-9]+)$/);
    if (onlyNumberMatch) {
      const v = parseFloat(onlyNumberMatch[1]);
      input.value = (v / 100).toString();
      return;
    }

    // Otherwise: try to find a trailing number and convert it
    const trailingNumMatch = expr.match(/([0-9]*\.?[0-9]+)\s*$/);
    if (trailingNumMatch) {
      const n = parseFloat(trailingNumMatch[1]);
      input.value = expr.replace(trailingNumMatch[1], (n / 100).toString());
      return;
    }

    // If all else fails, do nothing
  }

  if (percentageBtn) {
    percentageBtn.addEventListener('click', handlePercent);
  }

  // ---- Safe evaluator (shunting-yard -> RPN) ----
  function toRPN(expr) {
    const tokens = expr.match(/(\d+(\.\d+)?)|[+\-*/()]|\./g) || [];
    const out = [];
    const ops = [];
    const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
    tokens.forEach(t => {
      if (!isNaN(t)) out.push(t);
      else if (['+', '-', '*', '/'].includes(t)) {
        while (ops.length &&
               ['+', '-', '*', '/'].includes(ops[ops.length-1]) &&
               prec[ops[ops.length-1]] >= prec[t]) out.push(ops.pop());
        ops.push(t);
      } else if (t === '(') ops.push(t);
      else if (t === ')') {
        while (ops.length && ops[ops.length-1] !== '(') out.push(ops.pop());
        ops.pop();
      }
    });
    while (ops.length) out.push(ops.pop());
    return out;
  }

  function evalRPN(rpn) {
    const st = [];
    for (let token of rpn) {
      if (!isNaN(token)) st.push(parseFloat(token));
      else {
        const b = st.pop();
        const a = st.pop();
        if (token === '+') st.push(a + b);
        else if (token === '-') st.push(a - b);
        else if (token === '*') st.push(a * b);
        else if (token === '/') st.push(a / b);
      }
    }
    return st.pop();
  }

  function safeEvaluate(expr) {
    if (!expr) return '';
    if (/[^0-9+\-*/().\s]/.test(expr)) return 'Error';
    try {
      const rpn = toRPN(expr);
      const res = evalRPN(rpn);
      return Number.isFinite(res) ? res : 'Error';
    } catch (e) {
      return 'Error';
    }
  }

  // Equals button
  equal.addEventListener('click', () => {
    const res = safeEvaluate(input.value);
    if (res !== 'Error' && input.value.trim() !== '') {
      const entry = document.createElement('div');
      entry.textContent = `${input.value} = ${res}`;
      if (historyContent) historyContent.prepend(entry);
    }
    input.value = res;
  });

  // Friendly console debug
  console.log('buttons:', buttonInput.length, 'input:', input, 'equals:', equal, 'erase:', !!erase, 'percent:', !!percentageBtn);
});
