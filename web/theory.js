window.THEORY = [
  {
    id: "curry-howard",
    title: "1. Утверждение — это тип",
    html: `
      <p><strong>Curry–Howard:</strong> утверждение — это тип, доказательство — терм
      этого типа. Если <code>A : Prop</code>, то <code>a : A</code> читается как
      «<code>a</code> доказывает <code>A</code>».</p>
      <p>Импликация — это функция:</p>
      <pre><code>A -> B   -- из доказательства A получить доказательство B
fun a => ...  -- доказательство A -> B</code></pre>
      <p>Поэтому проверка доказательства — это проверка типов. Никакой отдельной
      «логики» в ядре нет: есть только <code>Pi</code>, <code>Lam</code> и
      <code>App</code>.</p>
      <table>
        <tr><th>Логика</th><th>Типы</th></tr>
        <tr><td><code>A -> B</code></td><td>функция из <code>A</code> в <code>B</code></td></tr>
        <tr><td><code>A ∧ B</code></td><td><code>And A B</code>, кодировка через <code>forall</code></td></tr>
        <tr><td><code>A ∨ B</code></td><td><code>Or A B</code>, кодировка через <code>forall</code></td></tr>
        <tr><td><code>⊥</code></td><td><code>False := forall C : Prop, C</code></td></tr>
      </table>
      <p>Вывод: доказать теорему — значит построить терм нужного типа. Тренажёр
      делает ровно это.</p>
    `,
  },
  {
    id: "terms",
    title: "2. Термы и функции",
    html: `
      <p>Основные конструкции:</p>
      <pre><code>x              -- переменная
f a            -- применение
fun x => t     -- лямбда
(x : A) -> B   -- зависимый функциональный тип
forall x : A, B -- то же самое, но читается как «для всех»</code></pre>
      <p>Тождественная функция:</p>
      <pre><code>def id (A : Type) (x : A) : A := x</code></pre>
      <p>Её тип: <code>(A : Type) -> (x : A) -> A</code>. Параметры
      <code>A</code> и <code>x</code> — обычные аргументы, тело — <code>x</code>.</p>
      <p>Лямбда без аннотации проверяется только там, где ожидается функция:</p>
      <pre><code>theorem t (A : Prop) (a : A) : A := a
theorem u (A : Prop) : A -> A := fun a => a</code></pre>
      <p>Во втором случае тип <code>a</code> берётся из ожидаемого
      <code>A -> A</code>.</p>
    `,
  },
  {
    id: "commands",
    title: "3. Команды и вывод",
    html: `
      <table>
        <tr><th>Команда</th><th>Смысл</th></tr>
        <tr><td><code>def name ... : T := t</code></td><td>определение; <code>t</code> проверяется против <code>T</code></td></tr>
        <tr><td><code>theorem name ... : T := t</code></td><td>то же, но <code>T</code> обязан быть пропозицией</td></tr>
        <tr><td><code>axiom name ... : T</code></td><td>принять <code>T</code> без доказательства</td></tr>
        <tr><td><code>#check e</code></td><td>напечатать терм и его тип</td></tr>
        <tr><td><code>#reduce e</code></td><td>нормализовать терм</td></tr>
      </table>
      <p>Комментарии начинаются с <code>--</code>. Декларации идут подряд, без
      точек с запятой.</p>
      <p>Успешная проверка печатает тип:</p>
      <pre><code>theorem my_id : (A : Prop) -> (a : A) -> A</code></pre>
      <p>Ошибка печатает позицию, имя декларации и что не сошлось:</p>
      <pre><code>1:1: ошибка: в \`bad\`: несовпадение типов: ожидался \`B\`, получен \`A\`</code></pre>
    `,
  },
  {
    id: "logic",
    title: "4. Логика: True, False, And, Or",
    html: `
      <p>В прелюдии логика закодирована через <code>forall</code>:</p>
      <pre><code>def True : Prop := forall C : Prop, C -> C
def False : Prop := forall C : Prop, C
def And (A B : Prop) : Prop := forall C, (A -> B -> C) -> C
def Or (A B : Prop) : Prop := forall C, (A -> C) -> (B -> C) -> C
def Not (A : Prop) : Prop := A -> False</code></pre>
      <p>Из этого уже есть готовые леммы:</p>
      <ul>
        <li><code>true_intro : True</code>;</li>
        <li><code>and_intro A B a b : And A B</code>;</li>
        <li><code>and_left</code>, <code>and_right</code> — достать компоненту;</li>
        <li><code>or_intro_left</code>, <code>or_intro_right</code> — выбрать ветку;</li>
        <li><code>or_elim A B C h f g</code> — разбор <code>Or</code>;</li>
        <li><code>false_elim A h : A</code> — из <code>False</code> что угодно.</li>
      </ul>
      <p>Конструктивная логика не даёт <code>¬¬A -> A</code> и
      <code>¬(A ∧ B) -> ¬A ∨ ¬B</code> — это классические законы.</p>
    `,
  },
  {
    id: "quantifiers",
    title: "5. Кванторы",
    html: `
      <p><code>forall</code> — встроенный зависимый тип. <code>Exists</code>
      закодирован как «для любого <code>Q</code>, если из любого свидетеля
      следует <code>Q</code>, то <code>Q</code>»:</p>
      <pre><code>def Exists (A : Type) (P : A -> Prop) : Prop :=
  forall Q : Prop, (forall x : A, P x -> Q) -> Q</code></pre>
      <p>Работа с ним:</p>
      <pre><code>exists_intro A P x p : Exists A P
exists_elim A P Q h f : Q</code></pre>
      <p>Пример: доказать, что <code>x</code> равен сам себе.</p>
      <pre><code>theorem exists_self (A : Type) (x : A) :
    Exists A (fun y => Eq A y x) :=
  exists_intro A (fun y => Eq A y x) x (eq_refl A x)</code></pre>
      <p>Конструктивно верны <code>(∀x, ¬P x) -> ¬∃x, P x</code> и
      <code>¬∃x, P x -> ∀x, ¬P x</code>. Обратное «из <code>¬∀</code> получить
      <code>∃¬</code>» — уже классика.</p>
    `,
  },
  {
    id: "equality",
    title: "6. Равенство Лейбница",
    html: `
      <p>Равенство определено как «всё, что верно про <code>x</code>, верно и про
      <code>y</code>»:</p>
      <pre><code>def Eq (A : Type) (x y : A) : Prop :=
  forall P : A -> Prop, P x -> P y</code></pre>
      <p>Это даёт рефлексивность, симметричность, транзитивность и замену в любом
      предикате:</p>
      <pre><code>eq_refl A x : Eq A x x
eq_sym A x y h : Eq A y x
eq_trans A x y z hxy hyz : Eq A x z</code></pre>
      <p>Главный приём — подставить свой предикат:</p>
      <pre><code>theorem eq_sym' (A : Type) (x y : A) (h : Eq A x y) : Eq A y x :=
  h (fun z => Eq A z x) (eq_refl A x)</code></pre>
      <p>Здесь <code>h</code> применяется к <code>P z := Eq A z x</code>:
      из <code>P x</code> получаем <code>P y</code>.</p>
    `,
  },
  {
    id: "sets",
    title: "7. Множества как предикаты",
    html: `
      <p>Множество на типе <code>A</code> — это предикат
      <code>X : A -> Prop</code>. «<code>x ∈ X</code>» — это
      <code>X x : Prop</code>.</p>
      <pre><code>def Subset (A : Type) (X Y : A -> Prop) : Prop :=
  forall x : A, X x -> Y x

def Union (A : Type) (X Y : A -> Prop) : A -> Prop :=
  fun x => Or (X x) (Y x)

def Inter ... := fun x => And (X x) (Y x)
def Compl ... := fun x => Not (X x)</code></pre>
      <p>Равенство множеств как <code>Eq (A -> Prop) X Y</code> недоступно:
      нет функциональной экстенсиональности. Вместо него доказывают два
      включения — <code>Subset X Y</code> и <code>Subset Y X</code>.</p>
      <p>Пример де Моргана:</p>
      <pre><code>theorem de_morgan (A : Type) (X Y : A -> Prop) :
    Subset A (Compl A (Union A X Y))
             (Inter A (Compl A X) (Compl A Y)) :=
  fun x h => and_intro (Not (X x)) (Not (Y x))
    (fun hx => h (or_intro_left (X x) (Y x) hx))
    (fun hy => h (or_intro_right (X x) (Y x) hy))</code></pre>
    `,
  },
  {
    id: "errors",
    title: "8. Как читать ошибки",
    html: `
      <table>
        <tr><th>Сообщение</th><th>Что делать</th></tr>
        <tr><td><code>несовпадение типов: ожидался A, получен B</code></td><td>тело доказательства имеет не тот тип; проверь терм</td></tr>
        <tr><td><code>неизвестное имя</code></td><td>опечатка или имя не объявлено в прелюдии</td></tr>
        <tr><td><code>не удаётся вывести тип лямбды без аннотаций</code></td><td>добавь <code>(x : A)</code> или используй лямбду там, где ожидается функция</td></tr>
        <tr><td><code>теорема должна утверждать пропозицию</code></td><td>тип <code>theorem</code> должен жить в <code>Prop</code></td></tr>
        <tr><td><code>ожидалось ...</code></td><td>синтаксис: скобки, <code>:=</code>, <code>=&gt;</code></td></tr>
      </table>
      <p>Позиция <code>строка:колонка</code> указывает на декларацию или токен.
      Внутри декларации точного места нет — это известное ограничение ядра.</p>
      <p>Совет: если не сходится тип, выпиши на бумаге, что дано и что нужно,
      затем применяй функции по одной.</p>
    `,
  },
];
