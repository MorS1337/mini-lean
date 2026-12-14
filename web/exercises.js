window.EXERCISES = [
  {
    id: "identity",
    level: "Разминка",
    title: "Тождество",
    task: `
      <p>Самое начало: у тебя есть доказательство <code>a : A</code>, нужно
      вернуть доказательство того же <code>A</code>.</p>
      <p>Замени комментарий на терм. Подсказка: тело теоремы — это просто
      переменная.</p>
    `,
    hint: "Терм типа A уже лежит среди параметров: это `a`.",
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
    task: `
      <p>Докажи <code>A</code>, хотя на вход дали ещё и <code>B</code>.
      Второй аргумент можно не использовать.</p>
    `,
    hint: "Верни `a`.",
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
    task: `
      <p><code>And A B</code> — это пара доказательств. Собери из
      <code>h : And A B</code> доказательство <code>And B A</code>.</p>
      <p>Пригодятся <code>and_left</code>, <code>and_right</code> и
      <code>and_intro</code>.</p>
    `,
    hint: "`and_intro B A (and_right A B h) (and_left A B h)`.",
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
    task: `
      <p><code>Or A B</code> — это «или», закодированное через
      <code>forall</code>. Разбери <code>h</code> через <code>or_elim</code>
      и в каждой ветке верни <code>Or B A</code>.</p>
    `,
    hint: "В ветке `a : A` бери `or_intro_right B A a`, в ветке `b : B` — `or_intro_left B A b`.",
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
    task: `
      <p><code>Not (Not A)</code> — это <code>(A -> False) -> False</code>.
      Дан <code>a : A</code>; докажи, что <code>Not (Not A)</code>.</p>
      <p>Это конструктивно: из <code>A</code> действительно следует
      <code>¬¬A</code>. Обратное — уже классика.</p>
    `,
    hint: "Возьми `h : Not A` и примени его к `a`.",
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
    task: `
      <p>Докажи, что для любого <code>x : A</code> существует <code>y</code>,
      равный <code>x</code>.</p>
      <p><code>Exists</code> собран через <code>forall</code>; используй
      <code>exists_intro</code> и <code>eq_refl</code>.</p>
    `,
    hint: "Свидетель — `x`, доказательство — `eq_refl A x`.",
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
    task: `
      <p>Равенство Лейбница: <code>Eq A x y</code> — это
      <code>forall P, P x -> P y</code>. Выведи
      <code>Eq A y x</code> из <code>h : Eq A x y</code>.</p>
      <p>Подставь в <code>h</code> предикат <code>fun z => Eq A z x</code>.</p>
    `,
    hint: "`h (fun z => Eq A z x) (eq_refl A x)`.",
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
    task: `
      <p>Если <code>f : A -> B</code> и <code>g : B -> C</code> инъективны,
      то <code>fun x => g (f x)</code> инъективна.</p>
      <p>Начни с <code>hg</code>, затем примени <code>hf</code>.</p>
    `,
    hint: "`fun x y h => hf x y (hg (f x) (f y) h)`.",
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
    task: `
      <p>Докажи включение
      <code>∁(X ∪ Y) ⊆ (∁X) ∩ (∁Y)</code>.</p>
      <p><code>h : Not (Union A X Y x)</code>; построй два отрицания через
      <code>or_intro_left</code>/<code>or_intro_right</code> и собери
      <code>And</code>.</p>
    `,
    hint: "`fun x h => and_intro ... (fun hx => h (or_intro_left ... hx)) (fun hy => h (or_intro_right ... hy))`.",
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
    task: `
      <p>Докажи конструктивное утверждение: если все <code>x</code> не
      удовлетворяют <code>P</code>, то не существует <code>x</code> с
      <code>P x</code>.</p>
      <p>Предположи <code>e : Exists A P</code>, разбери его через
      <code>exists_elim</code> и примени <code>h</code>.</p>
    `,
    hint: "`fun e => exists_elim A P False e (fun x p => h x p)`.",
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
