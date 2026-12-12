function isValid(s: string): boolean {
  let stack: string[] = [];

  const p = {
    ")": "(",
    "}": "{",
    "]": "[",
  };

  for (let i = 0; i < s.length; i++) {
    if (Object.values(p).includes(s[i])) {
      stack.push(s[i]);
    } else if (stack[stack.length - 1] === p[s[i]]) {
      stack.pop();
    } else {
      return false;
    }
  }

  return stack.length === 0;
}

console.log(isValid("()"));
console.log(isValid("()[]{}"));
console.log(isValid("(]"));
console.log(isValid("([])"));
console.log(isValid("([)]"));
console.log(isValid("({{{{}}}))"));
