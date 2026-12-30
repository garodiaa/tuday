const listClass = "list-decimal space-y-2 pl-5 marker:font-semibold marker:text-primary";

export function IosSteps() {
  return (
    <ol className={listClass}>
      <li>Open Tuday in <strong>Safari</strong>.</li>
      <li>Tap <strong>Share</strong> (the square with an arrow pointing up). If you don’t see it, tap <strong>•••</strong> first.</li>
      <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
      <li>Turn on <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li>
    </ol>
  );
}

export function AndroidSteps() {
  return (
    <ol className={listClass}>
      <li>Open Tuday in <strong>Chrome</strong>.</li>
      <li>Tap the <strong>three-dot menu</strong> in the top-right corner.</li>
      <li>Choose <strong>Add to Home screen</strong> or <strong>Install app</strong>, then confirm.</li>
    </ol>
  );
}
