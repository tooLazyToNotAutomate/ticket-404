/** Creates an element. Text is only ever set as text, never as HTML. */
export function el(tag, props = {}, ...children) {
  const { className, text, onClick, ...attributes } = props;
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  if (onClick) node.addEventListener("click", onClick);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children.filter(Boolean));
  return node;
}

export function button(text, onClick, className = "key") {
  return el("button", { type: "button", className, text, onClick });
}
