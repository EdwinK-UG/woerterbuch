const root = document.querySelector("#art");
const accessible = document.querySelector("#accessible");
const terms = document.querySelector("#terms");
const notice = document.querySelector("#state-announcement");
const machine = "Wort entdecken";
const sceneAsset = "wortwelten-c1-kapitel-3.riv";
let lessons, products, credits;
let file,
  player,
  selected = 0,
  state,
  triggers;
let loaded = false;
function text(tag, content, className) {
  const el = document.createElement(tag);
  el.textContent = content;
  if (className) el.className = className;
  return el;
}
function renderText() {
  const lesson = lessons[selected],
    step = lesson.states[state];
  const focus = document.activeElement?.dataset?.action;
  accessible.replaceChildren(
    text("p", lesson.meaning, "meaning"),
    text("p", step.prompt),
  );
  if (step.callout) accessible.append(text("p", step.callout));
  if (step.query) accessible.append(text("p", `Suchfeld: ${step.query}`));
  if (step.products) {
    const list = text("ul", "");
    for (const id of step.products) {
      const { name, price, waterproof } = products[id];
      list.append(
        text(
          "li",
          `${name}, ${price} €, ${waterproof ? "wasserdicht" : "nicht wasserdicht"}`,
        ),
      );
    }
    accessible.append(list);
  }
  const options = text("div", "", "options");
  for (const action of ["A", "B", "C", "Neu starten"]) {
    const button = step[action];
    if (!button && action !== "Neu starten") continue;
    const control = text("button", button?.[0] ?? "Neu starten", "opt");
    control.type = "button";
    control.dataset.action = action;
    if (step.filters && (action === "A" || action === "B"))
      control.setAttribute("aria-pressed", step.filters.includes(action));
    control.addEventListener("click", () => {
      if (triggers?.has(action)) triggers.get(action).fire();
      else move(button?.[1] ?? lesson.initialState);
    });
    options.append(control);
  }
  accessible.append(options);
  if (focus)
    (
      options.querySelector(`[data-action="${focus}"]`) ??
      options.firstElementChild
    )?.focus();
}
function move(next) {
  if (!(next in lessons[selected].states) || next === state) return;
  state = next;
  renderText();
  notice.textContent = lessons[selected].states[state].prompt;
}
function connectInput(lesson) {
  player.resizeDrawingSurfaceToCanvas();
  triggers = new Map(
    player.stateMachineInputs(machine)?.map((input) => [input.name, input]),
  );
  root.dataset.ready = lesson.key;
}
function selectScene(index) {
  selected = index;
  const lesson = lessons[index];
  state = lesson.initialState;
  triggers = undefined;
  delete root.dataset.ready;
  for (const [i, term] of [...terms.children].entries())
    term.setAttribute("aria-pressed", String(i === index));
  renderText();
  if (loaded) {
    player.reset({
      artboard: lesson.artboard,
      stateMachine: machine,
      autoplay: true,
    });
    player.setupRiveListeners({ isTouchScrollEnabled: true });
    connectInput(lesson);
  }
}
async function start() {
  const response = await fetch("scenes.json");
  if (!response.ok) throw new Error("Szenen nicht verfügbar");
  ({ lessons, products, credits } = await response.json());
  for (const [index, lesson] of lessons.entries()) {
    const tab = text("button", "", "tab");
    tab.type = "button";
    tab.append(
      text("span", String(index + 1).padStart(2, "0"), "count"),
      text("span", lesson.title),
    );
    tab.addEventListener("click", () => selectScene(index));
    terms.append(tab);
  }
  for (const credit of credits) {
    const item = text("li", "");
    const source = text("a", credit.credit);
    source.href = credit.url;
    const license = text("a", credit.license);
    license.href = credit.licenseUrl;
    item.append(source, " · ", license);
    document.querySelector("#credits").append(item);
  }

  const requested = new URLSearchParams(location.search).get("wort");
  const matched = lessons.findIndex((lesson) => lesson.id === requested);
  selectScene(Math.max(0, matched));
  new ResizeObserver(() => player?.resizeDrawingSurfaceToCanvas()).observe(
    root,
  );
  if (!window.rive) throw new Error("Rive ist nicht verfügbar");
  rive.RuntimeLoader.setWasmUrl(new URL("rive.wasm", location.href).href);
  rive.RuntimeLoader.setWasmFallbackUrl(null);
  file = new rive.RiveFile({ src: sceneAsset, enableRiveAssetCDN: false });
  await file.init();
  const starting = selected;
  player = new rive.Rive({
    canvas: root,
    riveFile: file,
    artboard: lessons[starting].artboard,
    stateMachine: machine,
    autoplay: true,
    isTouchScrollEnabled: true,
    onLoad() {
      loaded = true;
      if (selected !== starting) selectScene(selected);
      else connectInput(lessons[selected]);
    },
    onStateChange(event) {
      for (const next of event.data ?? []) move(next);
    },
    onLoadError: showFallback,
  });
}
function showFallback() {
  root.hidden = true;
  const support = document.querySelector("#support");
  support.open = true;
  if (!lessons)
    accessible.replaceChildren(
      text(
        "p",
        "Die interaktiven Fotos konnten nicht geladen werden. Bitte lade die Seite erneut.",
      ),
    );
}
start().catch(showFallback);
