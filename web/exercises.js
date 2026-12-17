window.EXERCISES = [
  {
    id: "identity",
    level: "Разминка",
    title: "Тождество",
    goal: "theorem my_id : (A : Prop) -> (a : A) -> A",
    task: `
      <p>Самое начало: у тебя есть доказательство <code>a : A</code>, нужно
      вернуть доказательство того же <code>A</code>.</p>
      <p>Замени комментарий на терм. Подсказка: тело теоремы — это просто
      переменная.</p>
    `,
    hint: "В контексте есть `a : A`. Нужен терм типа `A` — это просто имя `a`.",
    explanation:
      "Тело теоремы — терм типа A. Переменная a уже имеет тип A, поэтому подходит без применений. Ядро выводит тип a = A и сравнивает его с целью A.",
    starter: `theorem my_id (A : Prop) (a : A) : A :=
  -- допиши терм
`,
    solution: `theorem my_id (A : Prop) (a : A) : A := a
`,
  },
  {
    id: "ignore",
    level: "Разминка",
    title: "Лишний аргумент",
    goal: "theorem ignore : (A : Prop) -> (B : Prop) -> (a : A) -> (b : B) -> A",
    task: `
      <p>Докажи <code>A</code>, хотя на вход дали ещё и <code>B</code>.
      Второй аргумент можно не использовать.</p>
    `,
    hint: "Из `a : A` и `b : B` нужен результат `A`. Лишний `b` можно не использовать: верни `a`.",
    explanation:
      "Параметр b остаётся в контексте, но в теле не упоминается. Ядро не требует использовать все аргументы: тело проверяется только против типа A.",
    starter: `theorem ignore (A B : Prop) (a : A) (b : B) : A :=
  -- допиши терм
`,
    solution: `theorem ignore (A B : Prop) (a : A) (b : B) : A := a
`,
  },
  {
    id: "and-comm",
    level: "Логика",
    title: "Коммутативность конъюнкции",
    goal: "theorem my_and_comm : (A : Prop) -> (B : Prop) -> (h : And A B) -> And B A",
    task: `
      <p><code>And A B</code> — это пара доказательств. Собери из
      <code>h : And A B</code> доказательство <code>And B A</code>.</p>
      <p>Пригодятся <code>and_left</code>, <code>and_right</code> и
      <code>and_intro</code>.</p>
    `,
    hint: "Проверь типы: `and_left A B h : A`, `and_right A B h : B`. `and_intro B A` ждёт сначала доказательство `B`, затем `A`.",
    explanation:
      "And B A раскрывается в forall C, (B -> A -> C) -> C. and_intro B A b a возвращает fun C f => f b a: из b : B и a : A собирает пару в нужном порядке. Поэтому сначала and_right (даёт B), потом and_left (даёт A).",
    starter: `theorem my_and_comm (A B : Prop) (h : And A B) : And B A :=
  -- допиши терм
`,
    solution: `theorem my_and_comm (A B : Prop) (h : And A B) : And B A :=
  and_intro B A (and_right A B h) (and_left A B h)
`,
  },
  {
    id: "or-comm",
    level: "Логика",
    title: "Коммутативность дизъюнкции",
    goal: "theorem my_or_comm : (A : Prop) -> (B : Prop) -> (h : Or A B) -> Or B A",
    task: `
      <p><code>Or A B</code> — это «или», закодированное через
      <code>forall</code>. Разбери <code>h</code> через <code>or_elim</code>
      и в каждой ветке верни <code>Or B A</code>.</p>
    `,
    hint: "`or_elim A B (Or B A) h f g` разбирает `h : Or A B`. В ветке `a : A` нужен правый конструктор `or_intro_right B A a`, в ветке `b : B` — левый `or_intro_left B A b`.",
    explanation:
      "Or задан кодированием Чёрча, поэтому разбор — это применение h к цели C := Or B A и двум продолжениям. Для a : A строим Or B A правой ветвью (A — правая часть), для b : B — левой. Лямбды fun a => ... и fun b => ... проверяются против ожидаемых типов A -> ... и B -> ..., поэтому аннотации не нужны.",
    starter: `theorem my_or_comm (A B : Prop) (h : Or A B) : Or B A :=
  -- допиши терм
`,
    solution: `theorem my_or_comm (A B : Prop) (h : Or A B) : Or B A :=
  or_elim A B (Or B A) h
    (fun a => or_intro_right B A a)
    (fun b => or_intro_left B A b)
`,
  },
  {
    id: "double-neg",
    level: "Логика",
    title: "Двойное отрицание",
    goal: "theorem double_neg : (A : Prop) -> (a : A) -> Not (Not A)",
    task: `
      <p><code>Not (Not A)</code> — это <code>(A -> False) -> False</code>.
      Дан <code>a : A</code>; докажи, что <code>Not (Not A)</code>.</p>
      <p>Это конструктивно: из <code>A</code> действительно следует
      <code>¬¬A</code>. Обратное — уже классика.</p>
    `,
    hint: "`Not (Not A)` — это `(A -> False) -> False`. Введи `fun h => ...`, где `h : Not A`, и примени `h` к `a`.",
    explanation:
      "Not (Not A) = (A -> False) -> False. Лямбда fun h => h a имеет тип (A -> False) -> False при a : A: h ожидает A и возвращает False. Это конструктивное доказательство; обратное A <- ¬¬A потребовало бы классики.",
    starter: `theorem double_neg (A : Prop) (a : A) : Not (Not A) :=
  -- допиши терм
`,
    solution: `theorem double_neg (A : Prop) (a : A) : Not (Not A) :=
  fun h => h a
`,
  },
  {
    id: "exists-self",
    level: "Кванторы",
    title: "Свидетель exists",
    goal: "theorem exists_self : (A : Type) -> (x : A) -> Exists A (fun y : A => Eq A y x)",
    task: `
      <p>Докажи, что для любого <code>x : A</code> существует <code>y</code>,
      равный <code>x</code>.</p>
      <p><code>Exists</code> собран через <code>forall</code>; используй
      <code>exists_intro</code> и <code>eq_refl</code>.</p>
    `,
    hint: "`Exists A (fun y => Eq A y x)` строится через `exists_intro A P x p`. Свидетель — `x`, а `p` — рефлексивность `eq_refl A x : Eq A x x`.",
    explanation:
      "exists_intro A P x p упаковывает свидетеля x : A и доказательство p : P x. Если выбрать P := fun y => Eq A y x, то P x — это Eq A x x, которое даёт eq_refl A x. Итог: Exists A P.",
    starter: `theorem exists_self (A : Type) (x : A) :
    Exists A (fun y => Eq A y x) :=
  -- допиши терм
`,
    solution: `theorem exists_self (A : Type) (x : A) :
    Exists A (fun y => Eq A y x) :=
  exists_intro A (fun y => Eq A y x) x (eq_refl A x)
`,
  },
  {
    id: "eq-sym",
    level: "Равенство",
    title: "Симметричность равенства",
    goal: "theorem my_eq_sym : (A : Type) -> (x : A) -> (y : A) -> (h : Eq A x y) -> Eq A y x",
    task: `
      <p>Равенство Лейбница: <code>Eq A x y</code> — это
      <code>forall P, P x -> P y</code>. Выведи
      <code>Eq A y x</code> из <code>h : Eq A x y</code>.</p>
      <p>Подставь в <code>h</code> предикат <code>fun z => Eq A z x</code>.</p>
    `,
    hint: "Примени `h` к предикату `P := fun z => Eq A z x`. Остаток — `P x`, то есть `Eq A x x`; его закрывает `eq_refl A x`.",
    explanation:
      "h ожидает предикат P и доказательство P x, а возвращает P y. Подставляем P z := Eq A z x. Тогда P x = Eq A x x (закрывается eq_refl A x), а P y = Eq A y x — ровно цель. Это главный приём с равенством Лейбница: сам выбираешь, какое свойство переносить.",
    starter: `theorem my_eq_sym (A : Type) (x y : A) (h : Eq A x y) : Eq A y x :=
  -- допиши терм
`,
    solution: `theorem my_eq_sym (A : Type) (x y : A) (h : Eq A x y) : Eq A y x :=
  h (fun z => Eq A z x) (eq_refl A x)
`,
  },
  {
    id: "compose-injective",
    level: "Функции",
    title: "Композиция инъекций",
    goal: "theorem my_compose_injective : (A : Type) -> (B : Type) -> (C : Type) -> (f : A -> B) -> (g : B -> C) -> (hf : Injective A B f) -> (hg : Injective B C g) -> Injective A C (fun x : A => g (f x))",
    task: `
      <p>Если <code>f : A -> B</code> и <code>g : B -> C</code> инъективны,
      то <code>fun x => g (f x)</code> инъективна.</p>
      <p>Начни с <code>hg</code>, затем примени <code>hf</code>.</p>
    `,
    hint: "`Injective A C (fun x => g (f x))` раскрывается в `forall x y : A, Eq C (g (f x)) (g (f y)) -> Eq A x y`. Введи `fun x y h => ...`; `h : Eq C (g (f x)) (g (f y))`. Примени `hg` к `(f x)` и `(f y)`, затем `hf` к `x` и `y`.",
    explanation:
      "hg : Injective B C g, поэтому hg (f x) (f y) : Eq C (g (f x)) (g (f y)) -> Eq B (f x) (f y). Применив к h, получаем равенство f x = f y. Затем hf x y применяется к нему и даёт Eq A x y. Обрати внимание на порядок аргументов: сначала hg, потом hf.",
    starter: `theorem my_compose_injective (A B C : Type) (f : A -> B) (g : B -> C)
    (hf : Injective A B f) (hg : Injective B C g) :
    Injective A C (fun x => g (f x)) :=
  -- допиши терм
`,
    solution: `theorem my_compose_injective (A B C : Type) (f : A -> B) (g : B -> C)
    (hf : Injective A B f) (hg : Injective B C g) :
    Injective A C (fun x => g (f x)) :=
  fun x y h => hf x y (hg (f x) (f y) h)
`,
  },
  {
    id: "de-morgan",
    level: "Множества",
    title: "Де Морган для множеств",
    goal: "theorem my_de_morgan : (A : Type) -> (X : A -> Prop) -> (Y : A -> Prop) -> Subset A (Compl A (Union A X Y)) (Inter A (Compl A X) (Compl A Y))",
    task: `
      <p>Докажи включение
      <code>∁(X ∪ Y) ⊆ (∁X) ∩ (∁Y)</code>.</p>
      <p><code>h : Not (Union A X Y x)</code>; построй два отрицания через
      <code>or_intro_left</code>/<code>or_intro_right</code> и собери
      <code>And</code>.</p>
    `,
    hint: "`Subset A X Y` — это `forall x : A, X x -> Y x`. Введи `fun x h => ...`; `h : Not (Union A X Y x)` = `Or (X x) (Y x) -> False`. Нужно `and_intro (Not (X x)) (Not (Y x))` из двух доказательств: для `hx : X x` подай в `h` `or_intro_left (X x) (Y x) hx`, для `hy : Y x` — `or_intro_right (X x) (Y x) hy`.",
    explanation:
      "Цель Inter A (Compl A X) (Compl A Y) x раскрывается в And (Not (X x)) (Not (Y x)). Строим пару из двух функций: если дано hx : X x, то or_intro_left ... hx : Or (X x) (Y x) = Union A X Y x, и h превращает его в False. Аналогично для hy через правую ветвь. Так отрицание объединения даёт пересечение отрицаний.",
    starter: `theorem my_de_morgan (A : Type) (X Y : A -> Prop) :
    Subset A (Compl A (Union A X Y)) (Inter A (Compl A X) (Compl A Y)) :=
  -- допиши терм
`,
    solution: `theorem my_de_morgan (A : Type) (X Y : A -> Prop) :
    Subset A (Compl A (Union A X Y)) (Inter A (Compl A X) (Compl A Y)) :=
  fun x h => and_intro (Not (X x)) (Not (Y x))
    (fun hx => h (or_intro_left (X x) (Y x) hx))
    (fun hy => h (or_intro_right (X x) (Y x) hy))
`,
  },
  {
    id: "forall-not-exists",
    level: "Кванторы",
    title: "Forall против exists",
    goal: "theorem my_forall_not_exists : (A : Type) -> (P : A -> Prop) -> (h : (x : A) -> Not (P x)) -> Not (Exists A P)",
    task: `
      <p>Докажи конструктивное утверждение: если все <code>x</code> не
      удовлетворяют <code>P</code>, то не существует <code>x</code> с
      <code>P x</code>.</p>
      <p>Предположи <code>e : Exists A P</code>, разбери его через
      <code>exists_elim</code> и примени <code>h</code>.</p>
    `,
    hint: "`Not (Exists A P)` — это `(Exists A P) -> False`. Введи `fun e => ...`; `e : Exists A P`. Разбери `e` через `exists_elim A P False e (fun x p => h x p)`.",
    explanation:
      "exists_elim A P False e f разбирает e : Exists A P в цель False: для произвольного свидетеля x и доказательства p : P x применяет f. Берём f := fun x p => h x p: h x : P x -> False, поэтому h x p : False. Это конструктивное доказательство.",
    starter: `theorem my_forall_not_exists (A : Type) (P : A -> Prop)
    (h : forall x : A, Not (P x)) : Not (Exists A P) :=
  -- допиши терм
`,
    solution: `theorem my_forall_not_exists (A : Type) (P : A -> Prop)
    (h : forall x : A, Not (P x)) : Not (Exists A P) :=
  fun e => exists_elim A P False e (fun x p => h x p)
`,
  },
];
