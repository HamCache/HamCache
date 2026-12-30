async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

for (const button of document.querySelectorAll("button[data-copy]")) {
  const status = button.closest(".project-proof").querySelector("[role=status]");
  let clearing;
  button.hidden = false;
  button.addEventListener("click", async () => {
    clearTimeout(clearing);
    status.textContent = (await copy(button.dataset.copy)) ? button.dataset.copied : button.dataset.failed;
    clearing = setTimeout(() => (status.textContent = ""), 4000);
  });
}
