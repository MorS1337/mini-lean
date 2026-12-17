(() => {
  "use strict";

  let THEORY = [];
  let theoryLoadError = "";
  const EXERCISES = window.EXERCISES || [];

  const tabs = [...document.querySelectorAll("[data-tab]")];
  const sidebar = document.getElementById("sidebar");
  const main = document.getElementById("main");

  const storeKey = (name) => `minilean:${name}`;

  const storedOr = (name, fallback) => {
    const saved = localStorage.getItem(storeKey(name));
    return saved === null || saved === "" ? fallback : saved;
  };

  const state = {
    tab: storedOr("tab", "theory"),
    lesson: storedOr("lesson", ""),
    exercise: storedOr("exercise", EXERCISES.length ? EXERCISES[0].id : ""),
  };

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function passedIds() {
    try {
      const saved = new Set(JSON.parse(localStorage.getItem(storeKey("passed")) || "[]"));
      const known = new Set(EXERCISES.map((exercise) => exercise.id));
      return new Set([...saved].filter((id) => known.has(id)));
    } catch {
      return new Set();
    }
  }

  function savePassed(passed) {
    localStorage.setItem(storeKey("passed"), JSON.stringify([...passed]));
  }

  function markPassed(id) {
    const passed = passedIds();
    passed.add(id);
    savePassed(passed);
  }

  function unmarkPassed(id) {
    const passed = passedIds();
    passed.delete(id);
    savePassed(passed);
  }

  function updateProgressUi() {
    if (state.tab !== "practice") return;
    const passed = passedIds();
    const label = sidebar.querySelector(".side-label");
    if (label) {
      label.textContent = `Упражнения · ${passed.size} / ${EXERCISES.length}`;
    }
    sidebar.querySelectorAll("[data-exercise]").forEach((button) => {
      const status = button.querySelector(".side-status");
      if (!status) return;
      const done = passed.has(button.dataset.exercise);
      status.textContent = done ? "✓" : "";
      status.classList.toggle("done", done);
    });
  }

  function syncTabs() {
    tabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.tab === state.tab);
    });
  }

  function render() {
    syncTabs();
    if (state.tab === "theory") {
      renderTheory();
    } else if (state.tab === "practice") {
      renderPractice();
    } else {
      renderSandbox();
    }
  }

  function theorySidebar(activeId) {
    sidebar.innerHTML = `<div class="side-label">Теория</div>` +
      THEORY.map((lesson, index) => `
        <button type="button" class="side-item ${lesson.id === activeId ? "active" : ""}" data-lesson="${lesson.id}">
          <span class="side-index">${String(index + 1).padStart(2, "0")}</span>
          <span class="side-text"><span>${lesson.title.replace(/^\d+\.\s*/, "")}</span></span>
        </button>
      `).join("");

    sidebar.querySelectorAll("[data-lesson]").forEach((button) => {
      button.addEventListener("click", () => {
        state.lesson = button.dataset.lesson;
        renderTheory();
      });
    });
  }

  function renderTheory() {
    if (!THEORY.length) {
      main.innerHTML = theoryLoadError
        ? `<p>Теория не загрузилась: проверь theory.json (${escapeHtml(theoryLoadError)}).</p>`
        : `<p>Загрузка теории…</p>`;
      return;
    }
    const lesson = THEORY.find((item) => item.id === state.lesson) || THEORY[0];
    if (!lesson) {
      main.innerHTML = `<p>Теория не загрузилась: проверь theory.json.</p>`;
      return;
    }
    state.lesson = lesson.id;
    localStorage.setItem(storeKey("lesson"), state.lesson);
    theorySidebar(lesson.id);

    const index = THEORY.indexOf(lesson);
    main.innerHTML = `
      <article class="prose">
        <div class="eyebrow">Теория · ${index + 1} / ${THEORY.length}</div>
        <h1>${lesson.title}</h1>
        ${lesson.html}
        <div class="lesson-nav">
          <button type="button" class="ghost" id="prev" ${index === 0 ? "disabled" : ""}>← Назад</button>
          <button type="button" class="primary" id="next" ${index === THEORY.length - 1 ? "disabled" : ""}>Дальше →</button>
        </div>
      </article>
    `;

    const prev = document.getElementById("prev");
    const next = document.getElementById("next");
    if (prev) {
      prev.addEventListener("click", () => {
        state.lesson = THEORY[index - 1].id;
        renderTheory();
      });
    }
    if (next) {
      next.addEventListener("click", () => {
        state.lesson = THEORY[index + 1].id;
        renderTheory();
      });
    }
  }

  function practiceSidebar(activeId) {
    const passed = passedIds();
    sidebar.innerHTML = `<div class="side-label">Упражнения · ${passed.size} / ${EXERCISES.length}</div>` +
      EXERCISES.map((exercise, index) => `
        <button type="button" class="side-item ${exercise.id === activeId ? "active" : ""}" data-exercise="${exercise.id}">
          <span class="side-index">${String(index + 1).padStart(2, "0")}</span>
          <span class="side-text"><span>${exercise.title}</span><small>${exercise.level}</small></span>
          <span class="side-status ${passed.has(exercise.id) ? "done" : ""}">${passed.has(exercise.id) ? "✓" : ""}</span>
        </button>
      `).join("");

    sidebar.querySelectorAll("[data-exercise]").forEach((button) => {
      button.addEventListener("click", () => {
        state.exercise = button.dataset.exercise;
        renderPractice();
      });
    });
  }

  async function checkSource(source, button, output) {
    const label = button.textContent;
    button.disabled = true;
    button.textContent = "Проверяю…";
    output.className = "output pending";
    output.textContent = "Проверяю…";

    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: source,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.ok) {
        output.className = "output ok";
        output.textContent = data.lines.length
          ? data.lines.join("\n")
          : "Ошибок нет.";
        return { ok: true, lines: data.lines };
      }
      output.className = "output error";
      output.textContent = data.error;
      return { ok: false };
    } catch (error) {
      output.className = "output error";
      output.textContent = `Сервер недоступен: ${error.message}\nЗапусти: cargo run --bin trainer`;
      return { ok: false };
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  }

  function insertAtCursor(textarea, text) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    textarea.value = textarea.value.slice(0, start) + text + textarea.value.slice(end);
    textarea.selectionStart = textarea.selectionEnd = start + text.length;
  }

  function editorKeys(textarea, onCheck) {
    textarea.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        event.preventDefault();
        insertAtCursor(textarea, "  ");
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        onCheck();
      }
    });
  }

  function renderPractice() {
    const exercise = EXERCISES.find((item) => item.id === state.exercise) || EXERCISES[0];
    if (!exercise) {
      main.innerHTML = `<p>Упражнения не загрузились: проверь exercises.js.</p>`;
      return;
    }
    state.exercise = exercise.id;
    localStorage.setItem(storeKey("exercise"), state.exercise);
    practiceSidebar(exercise.id);

    const saved = localStorage.getItem(storeKey(`code:${exercise.id}`));
    const code = saved === null ? exercise.starter : saved;

    main.innerHTML = `
      <section class="exercise">
        <div class="eyebrow">${exercise.level}</div>
        <h1>${exercise.title}</h1>
        <div class="task">${exercise.task}</div>
        <div class="goal">
          <div class="goal-label">Цель — имя и сигнатуру менять нельзя</div>
          <code>${escapeHtml(exercise.goal || "")}</code>
        </div>

        <div class="editor">
          <div class="editor-bar"><span>exercise.pa</span><span>Ctrl/Cmd + Enter — проверить</span></div>
          <textarea id="editor" spellcheck="false" autocomplete="off">${escapeHtml(code)}</textarea>
        </div>

        <div class="actions">
          <button type="button" class="primary" id="check">Проверить</button>
          <button type="button" class="ghost" id="hint">Подсказка</button>
          <button type="button" class="ghost" id="solution">Показать решение</button>
          <button type="button" class="ghost" id="reset">Сбросить</button>
          <span class="badge" id="badge"></span>
        </div>

        <div id="hint-box" class="hint hidden"></div>
        <pre id="output" class="output">Прелюдия уже загружена. Допиши тело теоремы после := и нажми «Проверить»: ядро проверит именно цель из блока выше.</pre>
      </section>
    `;

    const editor = document.getElementById("editor");
    const output = document.getElementById("output");
    const checkButton = document.getElementById("check");
    const badge = document.getElementById("badge");
    const hintBox = document.getElementById("hint-box");

    editor.addEventListener("input", () => {
      localStorage.setItem(storeKey(`code:${exercise.id}`), editor.value);
    });
    editorKeys(editor, () => checkButton.click());

    async function check() {
      const result = await checkSource(editor.value, checkButton, output);
      if (!result.ok) return;
      if (!result.lines.includes(exercise.goal)) {
        output.className = "output error";
        output.textContent =
          "Код корректен, но в нём нет теоремы с нужной целью.\n\n" +
          `Нужна цель:\n${exercise.goal}\n\n` +
          "Не меняй имя и сигнатуру теоремы — допиши только тело после :=.";
        return;
      }
      output.className = "output ok";
      output.textContent = `${result.lines.join("\n")}\n\n✓ Цель доказана.`;
      if (exercise.explanation) {
        hintBox.textContent = exercise.explanation;
        hintBox.classList.remove("hidden");
      }
      markPassed(exercise.id);
      badge.textContent = "зачёт";
      badge.classList.add("done");
      updateProgressUi();
    }

    checkButton.addEventListener("click", check);

    document.getElementById("hint").addEventListener("click", () => {
      hintBox.textContent = exercise.hint;
      hintBox.classList.toggle("hidden");
    });

    document.getElementById("solution").addEventListener("click", () => {
      editor.value = exercise.solution;
      localStorage.setItem(storeKey(`code:${exercise.id}`), exercise.solution);
      output.className = "output pending";
      output.textContent = "Решение загружено. Нажми «Проверить».";
      hintBox.classList.add("hidden");
      editor.focus();
    });

    document.getElementById("reset").addEventListener("click", () => {
      editor.value = exercise.starter;
      localStorage.removeItem(storeKey(`code:${exercise.id}`));
      unmarkPassed(exercise.id);
      output.className = "output";
      output.textContent = "Вернул стартовый код. Отметка о зачёте сброшена.";
      badge.textContent = "";
      badge.classList.remove("done");
      hintBox.classList.add("hidden");
      updateProgressUi();
      editor.focus();
    });

    if (passedIds().has(exercise.id)) {
      badge.textContent = "зачёт";
      badge.classList.add("done");
    }
  }

  function renderSandbox() {
    const defaultCode = `-- Песочница: прелюдия уже загружена.
def id (A : Type) (x : A) : A := x

theorem test (A : Prop) (a : A) : A := a

#check test
#check and_intro
#reduce id
`;
    const saved = localStorage.getItem(storeKey("code:sandbox"));
    const code = saved === null ? defaultCode : saved;

    sidebar.innerHTML = `
      <div class="side-label">Песочница</div>
        <div class="side-note">
          Свободный файл поверх прелюдии. Доступны все имена из раздела
          «Шпаргалка» в теории: True, False, And, Or, Not, Eq, Exists,
          множества, отношения и Injective. В примере по умолчанию — только
          имена из прелюдии.
        </div>
    `;

    main.innerHTML = `
      <section class="exercise">
        <div class="eyebrow">Свободная проверка</div>
        <h1>Песочница</h1>
        <p class="task">Пиши любые <code>def</code>, <code>theorem</code>,
        <code>#check</code> и <code>#reduce</code>. Ошибки приходят с позицией
        относительно твоего файла. Полезно проверять здесь отдельные термы и
        леммы из теории.</p>

        <div class="editor">
          <div class="editor-bar"><span>sandbox.pa</span><span>Ctrl/Cmd + Enter — проверить</span></div>
          <textarea id="editor" spellcheck="false" autocomplete="off">${escapeHtml(code)}</textarea>
        </div>

        <div class="actions">
          <button type="button" class="primary" id="check">Проверить</button>
          <button type="button" class="ghost" id="example">Пример</button>
          <button type="button" class="ghost" id="clear">Очистить</button>
        </div>

        <pre id="output" class="output">Здесь можно проверить любую конструкцию.</pre>
      </section>
    `;

    const editor = document.getElementById("editor");
    const output = document.getElementById("output");
    const checkButton = document.getElementById("check");

    editor.addEventListener("input", () => {
      localStorage.setItem(storeKey("code:sandbox"), editor.value);
    });
    editorKeys(editor, () => checkButton.click());

    checkButton.addEventListener("click", () => {
      checkSource(editor.value, checkButton, output);
    });

    document.getElementById("example").addEventListener("click", () => {
      editor.value = defaultCode;
      localStorage.setItem(storeKey("code:sandbox"), defaultCode);
      editor.focus();
    });

    document.getElementById("clear").addEventListener("click", () => {
      editor.value = "";
      localStorage.removeItem(storeKey("code:sandbox"));
      output.className = "output";
      output.textContent = "Очищено.";
      editor.focus();
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.tab = tab.dataset.tab;
      localStorage.setItem(storeKey("tab"), state.tab);
      render();
    });
  });

  fetch("theory.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then((theory) => {
      THEORY = Array.isArray(theory) ? theory : [];
      theoryLoadError = "";
    })
    .catch((error) => {
      console.error("не удалось загрузить theory.json:", error);
      theoryLoadError = error.message || String(error);
    })
    .finally(() => {
      render();
    });
})();
