window.THEORY = [
  {
    id: "basics",
    title: "1. Главная идея: утверждение — это тип",
    html: `
      <p>В MiniLean нет отдельного словаря для «утверждений» и «доказательств».
      Утверждение — это <strong>тип</strong>, а доказательство — <strong>терм</strong>
      этого типа. Запись <code>a : A</code> читается так: «<code>a</code> имеет
      тип <code>A</code>», то есть «<code>a</code> доказывает <code>A</code>».</p>

      <p>Это принцип <strong>Curry–Howard</strong>: логика и типизация — две
      стороны одной механики. Проверить доказательство — значит проверить, что
      терм имеет нужный тип.</p>

      <h2>Пример</h2>
      <pre><code>theorem my_id (A : Prop) (a : A) : A := a</code></pre>
      <p>Читаем по частям:</p>
      <ul>
        <li><code>A : Prop</code> — параметр: произвольное утверждение
        <code>A</code>;</li>
        <li><code>a : A</code> — параметр: доказательство <code>A</code>;</li>
        <li><code>: A</code> — цель теоремы: нужно доказать <code>A</code>;</li>
        <li><code>:= a</code> — тело: предъявляем <code>a</code>, и оно уже имеет
        тип <code>A</code>.</li>
      </ul>

      <h2>Логика ↔ типы</h2>
      <table>
        <tr><th>Логика</th><th>В MiniLean</th><th>Что это как терм</th></tr>
        <tr>
          <td>Импликация <code>A -> B</code></td>
          <td><code>A -> B</code></td>
          <td>функция: из доказательства <code>A</code> делает доказательство <code>B</code></td>
        </tr>
        <tr>
          <td>Конъюнкция <code>A ∧ B</code></td>
          <td><code>And A B</code></td>
          <td>кодировка через <code>forall</code> (пара доказательств)</td>
        </tr>
        <tr>
          <td>Дизъюнкция <code>A ∨ B</code></td>
          <td><code>Or A B</code></td>
          <td>кодировка через <code>forall</code> («выбери ветку»)</td>
        </tr>
        <tr>
          <td>Ложь <code>⊥</code></td>
          <td><code>False</code></td>
          <td><code>forall C : Prop, C</code> — из лжи следует что угодно</td>
        </tr>
        <tr>
          <td>Истина <code>⊤</code></td>
          <td><code>True</code></td>
          <td><code>forall C : Prop, C -> C</code></td>
        </tr>
        <tr>
          <td>Для всех <code>∀ x : A, B</code></td>
          <td><code>forall x : A, B</code></td>
          <td>зависимая функция (встроена в ядро)</td>
        </tr>
        <tr>
          <td>Существует <code>∃ x : A, P x</code></td>
          <td><code>Exists A P</code></td>
          <td>кодировка через <code>forall</code> (свидетель + доказательство)</td>
        </tr>
      </table>

      <p>Слово <code>Prop</code> — это тип утверждений. Если <code>A : Prop</code>,
      то <code>A</code> — утверждение, а его «значения» — доказательства.
      <code>Type</code> — более широкий уровень: типами могут быть и функции,
      и сами <code>Prop</code>, и <code>Type</code>. Подробнее об уровнях — в
      разделе 3.</p>

      <h2>Как думать над любой задачей</h2>
      <ol>
        <li><strong>Что дано?</strong> Выпиши все параметры и их типы — это
        <em>контекст</em>.</li>
        <li><strong>Что нужно?</strong> Посмотри на тип после последнего
        <code>:</code> в объявлении теоремы — это <em>цель</em>.</li>
        <li><strong>Какой терм имеет тип цели?</strong> Собери его из данных:
        переменная, применение функции, лямбда.</li>
      </ol>

      <div class="note">
        <strong>Запомни:</strong> в MiniLean нет тактик и автоматики. Ты пишешь
        сам терм-доказательство, а ядро проверяет его тип. Если тип не сходится,
        ядро честно говорит, какой тип ожидался и какой получился.
      </div>
    `,
  },
  {
    id: "syntax",
    title: "2. Синтаксис языка за 5 минут",
    html: `
      <h2>Команды</h2>
      <table>
        <tr><th>Команда</th><th>Смысл</th></tr>
        <tr>
          <td><code>def name ... : T := t</code></td>
          <td>определение; <code>t</code> проверяется против <code>T</code></td>
        </tr>
        <tr>
          <td><code>theorem name ... : T := t</code></td>
          <td>то же, но <code>T</code> обязан быть утверждением (<code>Prop</code>)</td>
        </tr>
        <tr>
          <td><code>axiom name ... : T</code></td>
          <td>принять <code>T</code> без доказательства (дырка в логике!)</td>
        </tr>
        <tr>
          <td><code>#check e</code></td>
          <td>напечатать терм <code>e</code> и его тип</td>
        </tr>
        <tr>
          <td><code>#reduce e</code></td>
          <td>нормализовать <code>e</code> (раскрыть определения и применения)</td>
        </tr>
      </table>
      <p>Комментарии начинаются с <code>--</code> и идут до конца строки.
      Отдельных разделителей-точек с запятой нет: новая команда начинается со
      слова <code>def</code>, <code>theorem</code>, <code>axiom</code> или
      <code>#</code>.</p>

      <h2>Термы</h2>
      <table>
        <tr><th>Запись</th><th>Смысл</th></tr>
        <tr><td><code>x</code></td><td>переменная из контекста или глобальное имя</td></tr>
        <tr><td><code>f a</code></td><td>применение функции; левоассоциативно: <code>f a b</code> = <code>(f a) b</code></td></tr>
        <tr><td><code>f (g a)</code></td><td>вложенный аргумент — в скобках</td></tr>
        <tr><td><code>fun x => t</code></td><td>лямбда; тип <code>x</code> берётся из ожидаемого типа функции</td></tr>
        <tr><td><code>fun (x : A) => t</code></td><td>лямбда с явной аннотацией типа параметра</td></tr>
        <tr><td><code>(x : A) -> B</code></td><td>зависимый функциональный тип: для каждого <code>x : A</code> результат типа <code>B</code></td></tr>
        <tr><td><code>forall x : A, B</code></td><td>то же самое, читается «для всех <code>x : A</code> верно <code>B</code>»</td></tr>
        <tr><td><code>A -> B</code></td><td>независимая стрелка = <code>forall _ : A, B</code></td></tr>
        <tr><td><code>Prop</code>, <code>Type</code>, <code>Type 1</code></td><td>вселенные: <code>Prop = Sort 0</code>, <code>Type = Sort 1</code>, <code>Type n = Sort (n+1)</code></td></tr>
      </table>

      <h2>Как читать скобки и стрелки</h2>
      <ul>
        <li>Стрелка <strong>правоассоциативна</strong>:
        <code>A -> B -> C</code> означает <code>A -> (B -> C)</code>, то есть
        «из <code>A</code> получить функцию <code>B -> C</code>».</li>
        <li>Применение <strong>сильнее</strong> стрелки:
        <code>f a -> g b</code> означает <code>(f a) -> (g b)</code>.</li>
        <li>Параметры одной группы можно писать вместе:
        <code>(A B : Prop)</code> — это два параметра <code>A : Prop</code> и
        <code>B : Prop</code>; <code>(a b : A)</code> — два доказательства одного
        типа <code>A</code>.</li>
        <li>Если <code>forall</code> или <code>fun</code> стоит <em>аргументом</em>
        применения или внутри типа параметра без продолжения, его берут в скобки:
        <code>f (fun x => x)</code>, <code>fun (x : forall A : Prop, A) => ...</code>.</li>
      </ul>

      <h2>Что печатает ядро</h2>
      <p>Ядро выводит типы единообразно: <code>forall x : A, B</code>
      печатается как <code>(x : A) -> B</code>, а лямбда всегда получает
      аннотацию домена. Например:</p>
      <pre><code>def id (A : Type) (x : A) : A := x
#check id

-- вывод:
-- def id : (A : Type) -> (x : A) -> A
-- id : (A : Type) -> (x : A) -> A
#reduce id

-- вывод:
-- id ==> fun A : Type => fun x : A => x</code></pre>
      <p>Читаем тип <code>id</code>: это функция, которая сначала принимает тип
      <code>A : Type</code>, затем элемент <code>x : A</code> и возвращает
      элемент типа <code>A</code>.</p>

      <div class="note">
        <strong>Частый вопрос.</strong> Чем <code>forall x : A, B</code>
        отличается от <code>(x : A) -> B</code>? Ничем: это одна и та же
        конструкция <code>Pi</code>, просто разные записи. А <code>A -> B</code> —
        частный случай, когда <code>B</code> не зависит от аргумента.
      </div>
    `,
  },
  {
    id: "kernel-check",
    title: "3. Как ядро проверяет: infer, check и defeq",
    html: `
      <p>Ядро работает не с текстом, а с небольшим <strong>ядром термов</strong>:</p>
      <pre><code>Term ::= Sort(n)          -- вселенная уровня n: Sort 0 = Prop, Sort 1 = Type
       | Var(i)           -- переменная с de Bruijn-индексом i
       | Pi(x, A, B)      -- тип зависимой функции (forall / ->)
       | Lam(x, A, b)     -- лямбда
       | App(f, a)        -- применение
       | Const(c)         -- глобальная декларация (def / theorem / axiom)</code></pre>
      <p>Парсер превращает текст в поверхностное AST <code>SExpr</code>, а
      <code>checker</code> элаборирует его в <code>Term</code> и проверяет типы.
      Имена из текста превращаются в индексы де Брёйна, а глобальные имена — в
      <code>Const</code>.</p>

      <h2>Два режима: infer и check</h2>
      <table>
        <tr><th>Режим</th><th>Вход</th><th>Что делает</th></tr>
        <tr>
          <td><code>infer(env, ctx, e)</code></td>
          <td>терм <code>e</code></td>
          <td>синтезирует пару <code>(core, ty)</code>: ядро терма и его тип</td>
        </tr>
        <tr>
          <td><code>check(env, ctx, e, expected)</code></td>
          <td>терм <code>e</code> и ожидаемый тип <code>expected</code></td>
          <td>проверяет, что <code>e</code> имеет тип <code>expected</code></td>
        </tr>
      </table>
      <p>Почему два режима? Лямбду без аннотации нельзя вывести «с нуля», но
      можно проверить против известного типа <code>Pi</code>: из ожидаемого
      <code>Pi</code> берутся типы параметров. Поэтому:</p>
      <ul>
        <li><code>#check fun x => x</code> — ошибка (тип лямбды неизвестен);</li>
        <li><code>theorem t : A -> A := fun x => x</code> — работает (ожидается
        <code>A -> A</code>, значит <code>x : A</code>);</li>
        <li><code>#check fun (A : Prop) (x : A) => x</code> — работает (аннотации
        заданы явно).</li>
      </ul>

      <h2>Правила вывода типов</h2>
      <table>
        <tr><th>Терм</th><th>Правило</th></tr>
        <tr>
          <td>переменная <code>x</code></td>
          <td>сначала ищем в локальном контексте <code>ctx</code>, затем в
          глобальном <code>env</code>; тип берётся из найденной декларации</td>
        </tr>
        <tr>
          <td><code>Sort(n)</code></td>
          <td><code>Sort(n) : Sort(n+1)</code>, то есть <code>Prop : Type</code>,
          <code>Type : Type 1</code></td>
        </tr>
        <tr>
          <td><code>Pi(x : A, B)</code></td>
          <td>если <code>A : Sort(i)</code>, а <code>B : Sort(j)</code> при
          <code>x : A</code>, то <code>Pi</code> имеет тип
          <code>Sort(0)</code> при <code>j = 0</code>, иначе
          <code>Sort(max(i, j))</code></td>
        </tr>
        <tr>
          <td>применение <code>f a</code></td>
          <td>если <code>f : Pi(x : A, B)</code> и <code>a : A</code>, то
          <code>f a : B[x := a]</code> (подстановка аргумента)</td>
        </tr>
        <tr>
          <td>лямбда <code>fun (x : A) => b</code></td>
          <td>проверяется против ожидаемого <code>Pi(x : A, B)</code>; аннотация
          <code>A</code> сверяется с доменом через defeq; тип тела проверяется
          против <code>B</code></td>
        </tr>
      </table>
      <p>Следствие правила для <code>Pi</code>: <code>Prop</code>
      <strong>импредикативен</strong>. Если результат — утверждение
      (<code>j = 0</code>), то и весь тип-произведение живёт в
      <code>Prop</code>, даже если домен — большой тип. Поэтому
      <code>forall A : Prop, A -> A : Prop</code>, и по <code>Prop</code> можно
      количественно квантифицировать внутри <code>Prop</code>.</p>

      <h2>Мини-трассировка</h2>
      <p>Разберём <code>theorem my_id (A : Prop) (a : A) : A := a</code>:</p>
      <ol>
        <li>Параметр <code>A</code>: выражение <code>Prop</code> элаборируется в
        <code>Sort(0)</code>; его тип — <code>Sort(1)</code>, то есть
        <code>Type</code>. В контекст добавляем <code>A : Prop</code>.</li>
        <li>Параметр <code>a</code>: тип <code>A</code> элаборируется в
        <code>Var(0)</code>, тип которого <code>Prop</code>. В контекст
        добавляем <code>a : A</code>.</li>
        <li>Цель <code>A</code> элаборируется в <code>Var(1)</code>, её тип —
        <code>Sort(0)</code>. Значит, это пропозиция, и <code>theorem</code>
        допустим.</li>
        <li>Тело <code>a</code> проверяется против <code>Var(1)</code>:
        <code>check</code> вызывает <code>infer</code> для <code>a</code>,
        получает ядро <code>Var(0)</code> и тип <code>Var(1)</code>; defeq
        подтверждает совпадение.</li>
        <li>Результат оборачивается в <code>Lam</code> по параметрам <code>A</code>
        и <code>a</code>; тип — в <code>Pi</code> по ним же. Декларация
        добавляется в <code>Env</code>.</li>
      </ol>
      <p>В конце печатается:
      <code>theorem my_id : (A : Prop) -> (a : A) -> A</code>.</p>

      <h2>Defeq: когда типы считаются равными</h2>
      <p>Ядро сравнивает типы <strong>по определению</strong> (definitional
      equality, <code>def_eq</code>). Это не «математическое равенство», а
      вычислимая проверка:</p>
      <ul>
        <li><strong>β-редукция:</strong>
        <code>(fun x => b) a</code> заменяется на <code>b[x := a]</code>;</li>
        <li><strong>δ-развёртка:</strong> <code>Const(c)</code> раскрывается в
        тело декларации <code>c</code> (если оно есть; у <code>axiom</code>
        тела нет);</li>
        <li><strong>α-эквивалентность:</strong> имена связанных переменных не
        важны — благодаря de Bruijn-индексам <code>fun x => x</code> и
        <code>fun y => y</code> структурно равны.</li>
      </ul>
      <p><code>normalize</code> вычисляет полную нормальную форму (раскрывает
      определения и делает β-редукции под каждым конструктором), затем
      <code>alpha_eq</code> сравнивает структуры. Поэтому, например,
      <code>And B A</code> и <code>forall C : Prop, (B -> A -> C) -> C</code> —
      один и тот же тип: <code>And</code> разворачивается. Именно так тело
      <code>and_intro B A ...</code> получает ожидаемый тип <code>And B A</code>.</p>
      <div class="note">
        <strong>Чего здесь нет:</strong> η-эквивалентности
        (<code>fun x => f x</code> не равен автоматически <code>f</code>) и
        proof irrelevance. Это не мешает проверке примеров, но важно на защите:
        defeq = β + δ + α через полную нормализацию.
      </div>

      <h2>Кумулятивность и теоремы</h2>
      <p>Уровни вселенных кумулятивны: <code>Sort(i)</code> считается подтипом
      <code>Sort(j)</code> при <code>i &lt;= j</code>. Поэтому пропозиция
      <code>Prop : Sort 1</code> может использоваться там, где ожидается
      <code>Type</code>. В коде это проверяет <code>is_subtype</code>; она
      сравнивает именно верхнеуровневые <code>Sort(i)</code> и
      <code>Sort(j)</code>, а для остальных типов использует <code>def_eq</code>.
      Полноценного структурного subtyping для <code>Pi</code> нет — это известное
      ограничение.</p>
      <p>Отдельно <code>elaborate_decl</code> проверяет для <code>theorem</code>,
      что тип утверждения лежит в <code>Prop</code> (<code>ret_level == 0</code>).
      Иначе выводится ошибка «теорема должна утверждать пропозицию».</p>
    `,
  },
  {
    id: "kernel-data",
    title: "4. Ядро под капотом: de Bruijn, контекст, нормализация",
    html: `
      <h2>Зачем de Bruijn-индексы</h2>
      <p>В ядре связанные переменные не имеют имён: они заменены на индексы
      <code>Var(0)</code>, <code>Var(1)</code>, … где <code>Var(0)</code> —
      ближайший охватывающий binder. Например:</p>
      <pre><code>fun A : Type => fun x : A => x
-- тело x = Var(0)

fun A : Type => fun x : A => A
-- внутри второго binder A = Var(1)</code></pre>
      <p>Так α-эквивалентность становится обычным структурным равенством: не нужно
      переименовывать связанные переменные при сравнении. Имена остаются только
      для разрешения имён на поверхности и для красивого вывода.</p>

      <h2>Сдвиг и подстановка</h2>
      <ul>
        <li><code>shift(term, by)</code> увеличивает индекс каждой
        <em>свободной</em> переменной на <code>by</code>. При заходе под binder
        (в <code>Pi</code> или <code>Lam</code>) отсечка <code>cutoff</code>
        растёт на 1, поэтому связанные переменные не трогаются.</li>
        <li><code>substitute_top(body, argument)</code> заменяет
        <code>Var(0)</code> на <code>argument</code>, уменьшает индексы
        <code>&gt; 0</code> на 1 (убираем binder) и под внутренними binder'ами
        сдвигает <code>argument</code>, чтобы избежать <strong>захвата
        переменных</strong>.</li>
      </ul>
      <p>Классический пример capture-avoiding подстановки из тестов:</p>
      <pre><code>(fun y => #1)[x := #0]  ~~>  fun y => #1</code></pre>
      <p>Если бы мы просто подставили <code>#0</code> под <code>fun y</code>,
      переменная <code>y</code> «захватила» бы аргумент. Сдвиг на глубину
      binder'а превращает аргумент в <code>#1</code>, и он остаётся свободным.</p>

      <h2>Контекст типов</h2>
      <p>Локальный контекст <code>Ctx</code> — это <code>Vec&lt;(String, Term)&gt;</code>,
      где <strong>последний binder — самый внутренний</strong>. Каждый сохранённый
      тип уже ослаблен до текущего контекста. При добавлении нового binder'а
      <code>push</code> сдвигает все сохранённые типы и новый тип на 1. Тогда
      тип переменной <code>Var(i)</code> — это просто
      <code>ctx[ctx.len() - 1 - i]</code>, без дополнительных сдвигов при каждом
      обращении. Цена — <code>O(n)</code> на binder, что для учебных файлов
      несущественно.</p>

      <h2>WHNF и нормализация</h2>
      <ul>
        <li><code>whnf(term)</code> — weak head normal form: разворачивает
        <code>Const</code> в голове и делает β-редукцию на верхнем уровне,
        пока голова не станет нейтральной.</li>
        <li><code>normalize(term)</code> вызывает <code>whnf</code>, затем
        рекурсивно нормализует аргументы, домены и тела под <code>Pi</code> и
        <code>Lam</code>.</li>
        <li><code>def_eq(left, right)</code> сравнивает нормальные формы через
        <code>alpha_eq</code>.</li>
      </ul>
      <p>Полная нормализация — самый простой корректный путь для маленького
      ядра: не нужно писать отдельный conversion checker с завязкой на
      метапеременные. Риск — раздувание термов и отсутствие кэша; на больших
      библиотеках понадобились бы NbE/мемоизация. Рекурсивных определений в
      языке нет, поэтому нормализация хорошо типизированных термов
      завершается.</p>

      <h2>Граница доверия</h2>
      <table>
        <tr><th>Модуль</th><th>Ответственность</th><th>Доверяем?</th></tr>
        <tr><td><code>src/term.rs</code></td><td>термы, <code>shift</code>, подстановка, печать</td><td>да</td></tr>
        <tr><td><code>src/checker.rs</code></td><td>элаборация, <code>infer</code>/<code>check</code>, <code>whnf</code>, <code>normalize</code>, <code>def_eq</code></td><td>да</td></tr>
        <tr><td><code>src/env.rs</code></td><td>глобальные декларации, запрет дублей</td><td>да</td></tr>
        <tr><td><code>src/surface.rs</code></td><td>поверхностное AST <code>SExpr</code></td><td>нет</td></tr>
        <tr><td><code>src/parser.rs</code></td><td>лексер, парсер, <code>run_into</code></td><td>нет</td></tr>
        <tr><td><code>src/main.rs</code></td><td>CLI, файл/stdin, коды возврата</td><td>нет</td></tr>
        <tr><td><code>src/bin/trainer.rs</code></td><td>локальный HTTP-сервер тренажёра</td><td>нет</td></tr>
        <tr><td><code>web/</code></td><td>UI, теория, упражнения, прелюдия</td><td>нет</td></tr>
      </table>
      <p>Ядро доверяет только <code>term</code>, <code>checker</code> и
      <code>env</code>. Парсер может произвести любое <code>SExpr</code>, но
      объявление попадает в <code>Env</code> только после успешной элаборации
      и проверки тела. Ошибка в парсере может дать неверный разбор или отказ,
      но не может протащить неверное доказательство мимо проверки типов (при
      условии корректности самого ядра).</p>
    `,
  },
  {
    id: "proofs",
    title: "5. Как строить доказательства руками",
    html: `
      <p>Пока теория кажется абстрактной, вот рабочий алгоритм. Для каждой
      теоремы выписывай <strong>контекст</strong> (что дано) и
      <strong>цель</strong> (что нужно доказать).</p>

      <h2>Алгоритм</h2>
      <ol>
        <li><strong>Цель — функция <code>A -> B</code>?</strong> Введи
        <code>fun h => ...</code>; теперь у тебя есть <code>h : A</code>, а цель
        стала <code>B</code>. Если <code>A -> B -> C</code>, можно сразу
        <code>fun a b => ...</code>.</li>
        <li><strong>Цель — переменная/применение <code>P</code>?</strong> Найди в
        контексте или среди лемм терм, чей тип совпадает с <code>P</code>, либо
        функцию, возвращающую <code>P</code>, и примени её к аргументам.</li>
        <li><strong>Есть <code>h : And A B</code>?</strong> Используй
        <code>and_left A B h</code> (<code>A</code>) и
        <code>and_right A B h</code> (<code>B</code>).</li>
        <li><strong>Есть <code>h : Or A B</code>?</strong> Разбирай
        <code>or_elim A B C h f g</code>: в ветке <code>A</code> работает
        <code>f</code>, в ветке <code>B</code> — <code>g</code>.</li>
        <li><strong>Есть <code>h : Exists A P</code>?</strong> Разбирай
        <code>exists_elim A P Q h f</code>: <code>f</code> получает свидетеля
        <code>x</code> и доказательство <code>p : P x</code>.</li>
        <li><strong>Есть <code>h : False</code>?</strong> Из него выводится любая
        цель: <code>false_elim A h</code>.</li>
      </ol>

      <h2>Три маленьких примера</h2>
      <pre><code>theorem id_fun (A : Prop) : A -> A :=
  fun a => a

theorem const_fun (A B : Prop) : A -> B -> A :=
  fun a b => a

theorem compose (A B C : Prop) : (A -> B) -> (B -> C) -> A -> C :=
  fun f g a => g (f a)</code></pre>
      <p>Проверим последний: цель — <code>(A -> B) -> (B -> C) -> A -> C</code>.
      После <code>fun f g a =></code> в контексте
      <code>f : A -> B</code>, <code>g : B -> C</code>, <code>a : A</code>, а
      цель — <code>C</code>. Применяем <code>f</code> к <code>a</code>:
      <code>f a : B</code>. Применяем <code>g</code> к <code>f a</code>:
      <code>g (f a) : C</code>. Готово.</p>

      <h2>Частые ошибки</h2>
      <ul>
        <li><strong>Перепутан порядок аргументов.</strong> В MiniLean все
        аргументы явные: <code>and_intro A B a b</code>, а не
        <code>and_intro a b</code>. Смотри сигнатуру в разделе «Шпаргалка» или
        через <code>#check</code>.</li>
        <li><strong>Забыты скобки.</strong> Стрелка правоассоциативна:
        <code>A -> B -> C</code> — это <code>A -> (B -> C)</code>, а не
        <code>(A -> B) -> C</code>. Последнее записывается со скобками.</li>
        <li><strong>Лямбда без аннотации в <code>#check</code>.</strong>
        <code>#check fun x => x</code> не может вывести тип; в теле теоремы
        этого достаточно, потому что ожидаемый тип известен из цели.</li>
        <li><strong>Применение к не-функции.</strong> Ошибка «нельзя применить
        терм типа ...: это не функциональный тип» значит, что аргументов больше,
        чем ожидает функция, или перепутан порядок.</li>
        <li><strong>Подмена цели.</strong> Если написать теорему с другим
        утверждением, ядро проверит именно его. В тренажёре дополнительно
        сверяется сигнатура целевой теоремы, поэтому менять её бесполезно.</li>
      </ul>

      <div class="note">
        <strong>Совет.</strong> Если не сходится тип, не пытайся угадать весь
        терм сразу. Проверяй по одному применению: выпиши ожидаемый тип
        аргумента и фактический тип того, что подставляешь. В песочнице можно
        написать <code>#check lemma</code> и <code>#reduce expr</code>.
      </div>
    `,
  },
  {
    id: "logic",
    title: "6. Логика: True, False, And, Or, Not",
    html: `
      <p>В прелюдии нет встроенных логических связок — все они определены через
      <code>forall</code> и <code>-></code>. Поэтому «доказать <code>And A B</code>»
      значит построить терм соответствующего типа, а леммы
      <code>and_intro</code>/<code>and_left</code>/<code>and_right</code> — просто
      функции.</p>

      <pre><code>def True : Prop := forall C : Prop, C -> C
def False : Prop := forall C : Prop, C
def Not (A : Prop) : Prop := A -> False
def And (A B : Prop) : Prop := forall C : Prop, (A -> B -> C) -> C
def Or (A B : Prop) : Prop := forall C : Prop, (A -> C) -> (B -> C) -> C</code></pre>

      <h2>Как ими пользоваться</h2>
      <table>
        <tr><th>Утверждение</th><th>Ввести (доказать)</th><th>Использовать (разобрать)</th></tr>
        <tr>
          <td><code>True</code></td>
          <td><code>true_intro : True</code></td>
          <td>—</td>
        </tr>
        <tr>
          <td><code>False</code></td>
          <td>без <code>axiom</code> доказать нельзя</td>
          <td><code>false_elim A h : A</code> для любой цели <code>A</code></td>
        </tr>
        <tr>
          <td><code>Not A</code></td>
          <td>это <code>A -> False</code>: <code>fun h : A => ...</code></td>
          <td><code>h a : False</code>, если <code>h : Not A</code> и <code>a : A</code></td>
        </tr>
        <tr>
          <td><code>And A B</code></td>
          <td><code>and_intro A B a b : And A B</code></td>
          <td><code>and_left A B h : A</code>, <code>and_right A B h : B</code></td>
        </tr>
        <tr>
          <td><code>Or A B</code></td>
          <td><code>or_intro_left A B a : Or A B</code>,
          <code>or_intro_right A B b : Or A B</code></td>
          <td><code>or_elim A B C h f g : C</code>, где
          <code>f : A -> C</code>, <code>g : B -> C</code></td>
        </tr>
      </table>

      <h2>Почему кодировка работает</h2>
      <ul>
        <li><code>And A B</code> = «для любого утверждения <code>C</code>, если
        из <code>A</code> и <code>B</code> следует <code>C</code>, то
        <code>C</code>». Это ровно пара доказательств: конструктор
        <code>and_intro</code> даёт пару, а <code>and_left</code>/<code>and_right</code>
        извлекают компоненты.</li>
        <li><code>Or A B</code> = «для любого <code>C</code>, если есть
        <code>A -> C</code> и <code>B -> C</code>, то <code>C</code>». Это
        разбор случаев: конструктор выбирает левую или правую ветку, а
        <code>or_elim</code> применяет <code>h</code> к цели и двум
        продолжениям.</li>
        <li><code>True</code> тривиально доказывается тождественной функцией
        <code>fun C c => c</code>. <code>False</code> — это «из лжи следует
        любое <code>C</code>», поэтому тело без вызова <code>false_elim</code>
        построить нельзя.</li>
      </ul>

      <h2>Конструктивная логика</h2>
      <p>MiniLean реализует <strong>конструктивную</strong> логику: доказательство
      — это программа, которая строит свидетель.</p>
      <ul>
        <li>Конструктивно верно: <code>A -> Not (Not A)</code> (упражнение
        «Двойное отрицание»), <code>Not (A ∨ B) -> Not A ∧ Not B</code> и
        обратное включение.</li>
        <li>Не доказуемо без классической аксиомы:
        <code>Not (Not A) -> A</code> (снятие двойного отрицания),
        <code>Not (A ∧ B) -> Not A ∨ Not B</code>, закон исключённого третьего
        <code>A ∨ Not A</code>.</li>
      </ul>
      <p>Важно: <code>False</code> не доказуется в чистом ядре, но <code>axiom</code>
      позволяет объявить его «аксиомой». Это осознанный люк: аксиомы — доверие
      пользователю, а не баг ядра.</p>
    `,
  },
  {
    id: "quantifiers",
    title: "7. Кванторы: forall и Exists",
    html: `
      <h2>forall — встроенный зависимый тип</h2>
      <p><code>forall x : A, B</code> — это <code>Pi</code> ядра. Доказательство —
      функция <code>fun x => ...</code>, которая для каждого <code>x : A</code>
      даёт доказательство <code>B</code>. Если <code>B</code> не зависит от
      <code>x</code>, получаем обычную стрелку <code>A -> B</code>.</p>
      <pre><code>axiom test_forall : forall A : Prop, A -> A
-- это тип функции, которая по A и доказательству A возвращает A

theorem forall_id (A : Prop) : forall a : A, A :=
  fun a => a</code></pre>

      <h2>Exists — кодировка через forall</h2>
      <pre><code>def Exists (A : Type) (P : A -> Prop) : Prop :=
  forall Q : Prop, (forall x : A, P x -> Q) -> Q</code></pre>
      <p>Смысл: «если из любого свидетеля <code>x : A</code> с доказательством
      <code>P x</code> следует любое утверждение <code>Q</code>, то
      <code>Q</code>». Это одновременно и упаковка свидетеля, и принцип разбора.</p>
      <table>
        <tr><th>Лемма</th><th>Тип</th><th>Зачем</th></tr>
        <tr>
          <td><code>exists_intro</code></td>
          <td><code>(A : Type) -> (P : A -> Prop) -> (x : A) -> (p : P x) -> Exists A P</code></td>
          <td>предъявить свидетеля <code>x</code> и доказательство <code>p : P x</code></td>
        </tr>
        <tr>
          <td><code>exists_elim</code></td>
          <td><code>(A : Type) -> (P : A -> Prop) -> (Q : Prop) -> (h : Exists A P) -> (f : (x : A) -> P x -> Q) -> Q</code></td>
          <td>разобрать <code>h</code> в цель <code>Q</code>: применить <code>f</code> к свидетелю и его доказательству</td>
        </tr>
      </table>

      <h2>Пример: существует равный себе</h2>
      <pre><code>theorem exists_self (A : Type) (x : A) :
    Exists A (fun y => Eq A y x) :=
  exists_intro A (fun y => Eq A y x) x (eq_refl A x)</code></pre>
      <p>Здесь <code>P := fun y => Eq A y x</code>. Свидетель — <code>x</code>,
      а <code>P x</code> — это <code>Eq A x x</code>, которое даёт
      <code>eq_refl A x</code>. Ядро выводит тип:
      <code>Exists A (fun y : A => Eq A y x)</code>.</p>

      <h2>Отрицание и кванторы</h2>
      <ul>
        <li><strong>Конструктивно верно:</strong>
        <code>(forall x : A, Not (P x)) -> Not (Exists A P)</code>.
        Доказательство: предположить <code>e : Exists A P</code> и разобрать его
        через <code>exists_elim</code>; для свидетеля <code>x</code> и
        <code>p : P x</code> получим <code>h x p : False</code>.</li>
        <li><strong>Конструктивно верно:</strong>
        <code>Not (Exists A P) -> forall x : A, Not (P x)</code>.
        Доказательство: для данного <code>x</code> и <code>p : P x</code>
        построить <code>exists_intro A P x p</code> и применить <code>h</code>.</li>
        <li><strong>Не конструктивно:</strong>
        <code>Not (forall x : A, P x) -> Exists A (fun x => Not (P x))</code>.
        Из отсутствия универсального доказательства нельзя конструктивно
        извлечь конкретного свидетеля-контрпример.</li>
      </ul>
      <div class="note">
        <strong>Обрати внимание:</strong> <code>Exists</code> и <code>Eq</code>
        требуют <code>A : Type</code>, а логические связки — <code>Prop</code>.
        <code>Prop</code> сам является <code>Type</code> (кумулятивность), но
        <code>Type</code> не является <code>Prop</code>.
      </div>
    `,
  },
  {
    id: "equality",
    title: "8. Равенство Лейбница",
    html: `
      <p>В MiniLean равенство не встроено, а определено как «термы неразличимы
      всеми предикатами»:</p>
      <pre><code>def Eq (A : Type) (x y : A) : Prop :=
  forall P : A -> Prop, P x -> P y</code></pre>
      <p>Расшифровка: если <code>h : Eq A x y</code>, то для любого свойства
      <code>P : A -> Prop</code>, которое выполнено для <code>x</code>
      (<code>P x</code>), оно выполнено и для <code>y</code> (<code>P y</code>).</p>

      <h2>Базовые леммы</h2>
      <table>
        <tr><th>Лемма</th><th>Тип</th></tr>
        <tr><td><code>eq_refl</code></td><td><code>(A : Type) -> (x : A) -> Eq A x x</code></td></tr>
        <tr><td><code>eq_sym</code></td><td><code>(A : Type) -> (x : A) -> (y : A) -> (h : Eq A x y) -> Eq A y x</code></td></tr>
        <tr><td><code>eq_trans</code></td><td><code>(A : Type) -> (x : A) -> (y : A) -> (z : A) -> (hxy : Eq A x y) -> (hyz : Eq A y z) -> Eq A x z</code></td></tr>
      </table>

      <h2>Главный приём: подставить свой предикат</h2>
      <p>Докажем симметричность вручную:</p>
      <pre><code>theorem eq_sym' (A : Type) (x y : A) (h : Eq A x y) : Eq A y x :=
  h (fun z => Eq A z x) (eq_refl A x)</code></pre>
      <p>По шагам:</p>
      <ol>
        <li><code>h</code> — функция типа
        <code>forall P : A -> Prop, P x -> P y</code>.</li>
        <li>Выбираем предикат <code>P z := Eq A z x</code>.</li>
        <li><code>P x</code> — это <code>Eq A x x</code>; его даёт
        <code>eq_refl A x</code>.</li>
        <li><code>h P (P x)</code> возвращает <code>P y</code>, то есть
        <code>Eq A y x</code> — ровно цель.</li>
      </ol>
      <p>Аналогично <code>eq_trans</code> выбирает
      <code>P w := Eq A x w</code>: из <code>hyz : Eq A y z</code> и
      <code>hxy : Eq A x y = P y</code> получаем <code>P z = Eq A x z</code>.</p>

      <h2>Чего нет</h2>
      <ul>
        <li><strong>Функциональной экстенсиональности:</strong> из
        поточечного равенства <code>forall x, Eq B (f x) (g x)</code> нельзя
        автоматически вывести <code>Eq (A -> B) f g</code>. Поэтому равенство
        множеств-предикатов выражают двумя включениями <code>Subset</code>.</li>
        <li><strong>η-эквивалентности</strong> и proof irrelevance: defeq
        сравнивает термы через β/δ/α, а не «по смыслу».</li>
      </ul>
    `,
  },
  {
    id: "sets",
    title: "9. Множества, отношения, функции",
    html: `
      <h2>Множество — это предикат</h2>
      <p>На типе <code>A</code> множество задаётся функцией
      <code>X : A -> Prop</code>. Запись «<code>x ∈ X</code>» означает просто
      <code>X x : Prop</code>.</p>
      <pre><code>def Subset (A : Type) (X Y : A -> Prop) : Prop :=
  forall x : A, X x -> Y x

def Union (A : Type) (X Y : A -> Prop) : A -> Prop :=
  fun x => Or (X x) (Y x)

def Inter (A : Type) (X Y : A -> Prop) : A -> Prop :=
  fun x => And (X x) (Y x)

def Empty (A : Type) : A -> Prop := fun x => False
def Compl (A : Type) (X : A -> Prop) : A -> Prop := fun x => Not (X x)</code></pre>
      <p>Например, <code>Subset A X Y</code> — это
      <code>forall x : A, X x -> Y x</code>, то есть «для любого <code>x</code>,
      если <code>x ∈ X</code>, то <code>x ∈ Y</code>».</p>

      <h2>Пример: де Морган</h2>
      <pre><code>theorem de_morgan_union (A : Type) (X Y : A -> Prop) :
    Subset A (Compl A (Union A X Y)) (Inter A (Compl A X) (Compl A Y)) :=
  fun x h => and_intro (Not (X x)) (Not (Y x))
    (fun hx => h (or_intro_left (X x) (Y x) hx))
    (fun hy => h (or_intro_right (X x) (Y x) hy))</code></pre>
      <p>Разбор:</p>
      <ul>
        <li>Цель после раскрытия <code>Subset</code>:
        <code>forall x, Not (Union A X Y x) -> And (Not (X x)) (Not (Y x))</code>.</li>
        <li>Вводим <code>fun x h => ...</code>. Теперь
        <code>h : Or (X x) (Y x) -> False</code>.</li>
        <li>Цель — <code>And (Not (X x)) (Not (Y x))</code>. Строим пару через
        <code>and_intro</code>.</li>
        <li>Для первого отрицания: дано <code>hx : X x</code>; строим
        <code>or_intro_left (X x) (Y x) hx : Or (X x) (Y x)</code> и применяем
        <code>h</code>, получаем <code>False</code>.</li>
        <li>Для второго аналогично через <code>or_intro_right</code> и
        <code>hy : Y x</code>.</li>
      </ul>
      <p>Обратное включение <code>(∁X ∩ ∁Y) ⊆ ∁(X ∪ Y)</code> тоже доказуемо
      конструктивно; оба включения есть в <code>examples/discrete.pa</code>.</p>

      <h2>Отношения и эквивалентность</h2>
      <pre><code>def Reflexive (A : Type) (R : A -> A -> Prop) : Prop := forall x : A, R x x
def Symmetric (A : Type) (R : A -> A -> Prop) : Prop :=
  forall x y : A, R x y -> R y x
def Transitive (A : Type) (R : A -> A -> Prop) : Prop :=
  forall x y z : A, R x y -> R y z -> R x z

def Equivalence (A : Type) (R : A -> A -> Prop) : Prop :=
  And (Reflexive A R) (And (Symmetric A R) (Transitive A R))</code></pre>
      <p>Равенство <code>R x y := Eq A x y</code> — отношение эквивалентности:
      три компоненты собираются из <code>eq_refl</code>, <code>eq_sym</code>,
      <code>eq_trans</code> через <code>and_intro</code>.</p>

      <h2>Функции и инъективность</h2>
      <pre><code>def Injective (A B : Type) (f : A -> B) : Prop :=
  forall x y : A, Eq B (f x) (f y) -> Eq A x y</code></pre>
      <p>Тождественная функция инъективна. Композиция инъекций тоже:</p>
      <pre><code>theorem compose_injective (A B C : Type) (f : A -> B) (g : B -> C)
    (hf : Injective A B f) (hg : Injective B C g) :
    Injective A C (fun x => g (f x)) :=
  fun x y h => hf x y (hg (f x) (f y) h)</code></pre>
      <p>Порядок применения: <code>h : Eq C (g (f x)) (g (f y))</code>;
      <code>hg (f x) (f y) h : Eq B (f x) (f y)</code>; затем
      <code>hf x y</code> превращает это в <code>Eq A x y</code>.</p>
    `,
  },
  {
    id: "errors",
    title: "10. Ошибки, отладка и частые ловушки",
    html: `
      <h2>Таблица сообщений</h2>
      <table>
        <tr><th>Сообщение</th><th>Что означает и что делать</th></tr>
        <tr>
          <td><code>несовпадение типов: ожидался A, получен B</code></td>
          <td>Терм в теле (или аргумент) имеет тип <code>B</code>, а нужен
          <code>A</code>. Проверь, что именно возвращает выбранная лемма и в
          каком порядке идут аргументы.</td>
        </tr>
        <tr>
          <td><code>неизвестное имя foo</code></td>
          <td>Опечатка, имя объявлено позже или его нет в прелюдии. В
          <code>MiniLean</code> декларации видны только сверху вниз.</td>
        </tr>
        <tr>
          <td><code>не удаётся вывести тип лямбды без аннотаций</code></td>
          <td>Лямбда стоит в режиме <code>infer</code>, где тип неизвестен
          (например, <code>#check fun x => x</code>). Добавь аннотацию
          <code>fun (x : A) => ...</code> или используй лямбду там, где
          ожидается функция.</td>
        </tr>
        <tr>
          <td><code>теорема должна утверждать пропозицию</code></td>
          <td>Тип после <code>:</code> живёт в <code>Type</code>, а не в
          <code>Prop</code> (например, <code>theorem t : Type := ...</code>).
          Для типов и данных используй <code>def</code>, либо переформулируй
          утверждение как пропозицию.</td>
        </tr>
        <tr>
          <td><code>нельзя применить терм типа ...: это не функциональный тип</code></td>
          <td>Применяешь аргумент к тому, что не является функцией. Проверь
          число аргументов и тип функции через <code>#check</code>.</td>
        </tr>
        <tr>
          <td><code>уже объявлено</code></td>
          <td>Имя уже занято в этом файле/прелюдии. Переименуй декларацию.</td>
        </tr>
        <tr>
          <td><code>ожидалось ...</code></td>
          <td>Синтаксическая ошибка: проверь скобки, <code>:=</code>,
          <code>=&gt;</code>, <code>,</code>, правоассоциативность стрелок.</td>
        </tr>
      </table>

      <h2>Куда указывает позиция</h2>
      <p>Ошибки парсера указывают на конкретный токен
      (<code>строка:колонка</code>). Ошибки типизации указывают на начало
      декларации или <code>#check</code>/<code>#reduce</code>, потому что в AST
      ядра нет span'ов подтермов — это известное ограничение. Если непонятно,
      какое выражение виновато, вынеси его в песочницу и проверь по частям.</p>

      <h2>Чек-лист отладки</h2>
      <ol>
        <li>Выпиши контекст (все доступные имена и их типы) и цель отдельно.</li>
        <li>Проверь типы имён через <code>#check</code> — не доверяй памяти,
        особенно для <code>and_</code>, <code>or_</code>, <code>exists_</code>.</li>
        <li>Применяй функции по одной. Для каждого применения сверь домен
        (ожидаемый тип аргумента) с фактическим типом.</li>
        <li>Если в цели <code>And</code>/<code>Or</code>/<code>Exists</code>,
        вспомни соответствующий конструктор или принцип разбора из раздела 6–7.</li>
        <li>Если видишь <code>#reduce</code>, помни: он печатает полную
        нормальную форму, которая может быть длинной. Используй его точечно.</li>
      </ol>

      <div class="note">
        <strong>Помни про явные аргументы.</strong> В MiniLean нет неявных
        аргументов и метапеременных: <code>eq_refl A x</code>,
        <code>exists_intro A P x p</code>, <code>and_intro A B a b</code> — все
        параметры типов тоже передаются руками.
      </div>
    `,
  },
  {
    id: "cheatsheet",
    title: "11. Шпаргалка: синтаксис и прелюдия",
    html: `
      <h2>Синтаксис в одном месте</h2>
      <pre><code>-- комментарий до конца строки

def f (A : Type) (x : A) : A := x
theorem t (A : Prop) (a : A) : A := a
axiom ax : False

forall x : A, B        -- зависимый тип; то же самое (x : A) -> B
A -> B                 -- независимая стрелка (A -> B -> C = A -> (B -> C))
fun x => body          -- лямбда, когда ожидаемый тип известен
fun (x : A) => body    -- лямбда с аннотацией
f a b                  -- применение: (f a) b
f (g a)                -- вложенный аргумент в скобках

Prop                   -- Sort 0
Type                   -- Sort 1
Type 1                 -- Sort 2

#check expr            -- expr : type
#reduce expr           -- expr ==> нормальная форма</code></pre>
      <p>Параметры можно группировать: <code>(A B : Prop)</code> — два параметра
      одного типа. Новые команды не отделяются точкой с запятой; слова
      <code>def</code>, <code>theorem</code>, <code>axiom</code>,
      <code>fun</code>, <code>forall</code> не используются как имена.</p>

      <h2>Вся прелюдия (имена и типы)</h2>
      <p>Эти имена уже загружены в тренажёре и песочнице. Любой тип можно
      перепроверить командой <code>#check имя</code>.</p>
      <table>
        <tr><th>Имя</th><th>Тип</th></tr>
        <tr><td><code>True</code></td><td><code>Prop</code></td></tr>
        <tr><td><code>true_intro</code></td><td><code>True</code></td></tr>
        <tr><td><code>False</code></td><td><code>Prop</code></td></tr>
        <tr><td><code>false_elim</code></td><td><code>(A : Prop) -> (h : False) -> A</code></td></tr>
        <tr><td><code>Not</code></td><td><code>(A : Prop) -> Prop</code></td></tr>
        <tr><td><code>And</code></td><td><code>(A : Prop) -> (B : Prop) -> Prop</code></td></tr>
        <tr><td><code>and_intro</code></td><td><code>(A : Prop) -> (B : Prop) -> (a : A) -> (b : B) -> And A B</code></td></tr>
        <tr><td><code>and_left</code></td><td><code>(A : Prop) -> (B : Prop) -> (h : And A B) -> A</code></td></tr>
        <tr><td><code>and_right</code></td><td><code>(A : Prop) -> (B : Prop) -> (h : And A B) -> B</code></td></tr>
        <tr><td><code>Or</code></td><td><code>(A : Prop) -> (B : Prop) -> Prop</code></td></tr>
        <tr><td><code>or_intro_left</code></td><td><code>(A : Prop) -> (B : Prop) -> (a : A) -> Or A B</code></td></tr>
        <tr><td><code>or_intro_right</code></td><td><code>(A : Prop) -> (B : Prop) -> (b : B) -> Or A B</code></td></tr>
        <tr><td><code>or_elim</code></td><td><code>(A : Prop) -> (B : Prop) -> (C : Prop) -> (h : Or A B) -> (f : A -> C) -> (g : B -> C) -> C</code></td></tr>
        <tr><td><code>Eq</code></td><td><code>(A : Type) -> (x : A) -> (y : A) -> Prop</code></td></tr>
        <tr><td><code>eq_refl</code></td><td><code>(A : Type) -> (x : A) -> Eq A x x</code></td></tr>
        <tr><td><code>eq_sym</code></td><td><code>(A : Type) -> (x : A) -> (y : A) -> (h : Eq A x y) -> Eq A y x</code></td></tr>
        <tr><td><code>eq_trans</code></td><td><code>(A : Type) -> (x : A) -> (y : A) -> (z : A) -> (hxy : Eq A x y) -> (hyz : Eq A y z) -> Eq A x z</code></td></tr>
        <tr><td><code>Exists</code></td><td><code>(A : Type) -> (P : A -> Prop) -> Prop</code></td></tr>
        <tr><td><code>exists_intro</code></td><td><code>(A : Type) -> (P : A -> Prop) -> (x : A) -> (p : P x) -> Exists A P</code></td></tr>
        <tr><td><code>exists_elim</code></td><td><code>(A : Type) -> (P : A -> Prop) -> (Q : Prop) -> (h : Exists A P) -> (f : (x : A) -> P x -> Q) -> Q</code></td></tr>
        <tr><td><code>Subset</code></td><td><code>(A : Type) -> (X : A -> Prop) -> (Y : A -> Prop) -> Prop</code></td></tr>
        <tr><td><code>Union</code></td><td><code>(A : Type) -> (X : A -> Prop) -> (Y : A -> Prop) -> A -> Prop</code></td></tr>
        <tr><td><code>Inter</code></td><td><code>(A : Type) -> (X : A -> Prop) -> (Y : A -> Prop) -> A -> Prop</code></td></tr>
        <tr><td><code>Empty</code></td><td><code>(A : Type) -> A -> Prop</code></td></tr>
        <tr><td><code>Compl</code></td><td><code>(A : Type) -> (X : A -> Prop) -> A -> Prop</code></td></tr>
        <tr><td><code>Injective</code></td><td><code>(A : Type) -> (B : Type) -> (f : A -> B) -> Prop</code></td></tr>
      </table>
      <p>В прелюдии также определены <code>True</code>, <code>False</code>,
      <code>And</code>, <code>Or</code>, <code>Not</code>, <code>Eq</code>,
      <code>Exists</code>, <code>Subset</code>, <code>Union</code>,
      <code>Inter</code>, <code>Empty</code>, <code>Compl</code>,
      <code>Injective</code> через <code>forall</code> и <code>-></code>.</p>
    `,
  },
  {
    id: "defense-project",
    title: "12. Защита: архитектура, демо и точка расширения",
    html: `
      <h2>Карта проекта</h2>
      <table>
        <tr><th>Файл</th><th>Что делает</th><th>Доверенный?</th></tr>
        <tr><td><code>src/term.rs</code></td><td>термы, <code>shift</code>, подстановка, печать</td><td>да</td></tr>
        <tr><td><code>src/checker.rs</code></td><td>элаборация, <code>infer</code>/<code>check</code>, WHNF, нормализация, defeq</td><td>да</td></tr>
        <tr><td><code>src/env.rs</code></td><td>глобальные декларации, запрет дублей</td><td>да</td></tr>
        <tr><td><code>src/surface.rs</code></td><td>поверхностное AST <code>SExpr</code></td><td>нет</td></tr>
        <tr><td><code>src/parser.rs</code></td><td>лексер, парсер, <code>run_into</code></td><td>нет</td></tr>
        <tr><td><code>src/main.rs</code></td><td>CLI: файл/stdin, коды возврата</td><td>нет</td></tr>
        <tr><td><code>src/bin/trainer.rs</code></td><td>локальный HTTP-сервер тренажёра</td><td>нет</td></tr>
        <tr><td><code>web/</code></td><td>UI, теория, упражнения, прелюдия</td><td>нет</td></tr>
      </table>

      <h2>Поток данных</h2>
      <pre><code>файл .pa или текст из песочницы
  -> tokenize: токены с позициями line:col
  -> parse: Vec&lt;Command&gt;
  -> run_into(env, source):
       для каждой команды:
         Decl   -> elaborate_decl -> (Term типа, Term тела)
                -> env.insert(Decl) только после успешной проверки
         #check -> infer_expr -> печать "core : type"
         #reduce-> infer_expr -> normalize -> "core ==> normal"
  -> строка вывода или Error с line:col</code></pre>
      <p>Глобальное состояние — только <code>Env</code> (декларации). Локальный
      контекст <code>Ctx</code> создаётся на декларацию и клонируется при заходе
      под binder. Парсер не видит <code>Env</code> и не решает, верно ли
      доказательство; он только строит <code>Command</code>/<code>SExpr</code>.</p>

      <h2>Сквозной сценарий: <code>and_comm</code></h2>
      <pre><code>theorem and_comm (A B : Prop) (h : And A B) : And B A :=
  and_intro B A (and_right A B h) (and_left A B h)</code></pre>
      <ol>
        <li><code>tokenize</code> и <code>parse</code> дают
        <code>Command::Decl { kind: Theorem, name: and_comm, ... }</code>.</li>
        <li><code>elaborate_decl</code> по очереди добавляет в <code>Ctx</code>
        параметры <code>A : Prop</code>, <code>B : Prop</code>,
        <code>h : And A B</code>.</li>
        <li>Возвращаемый тип <code>And B A</code> элаборируется; его тип равен
        <code>Prop</code> (<code>Sort(0)</code>), значит <code>theorem</code>
        допустим.</li>
        <li>Проверяется тело против <code>And B A</code>. В
        <code>and_intro B A ...</code> ядро выводит тип константы
        <code>and_intro</code>, разворачивает его <code>Pi</code>-тип,
        проверяет аргументы <code>B</code>, <code>A</code>,
        <code>and_right A B h</code>, <code>and_left A B h</code>; при
        необходимости <code>def_eq</code> разворачивает <code>And</code> до
        <code>forall C, (A -> B -> C) -> C</code>.</li>
        <li>Тело оборачивается в <code>Lam</code> по параметрам, тип — в
        <code>Pi</code>; декларация вставляется в <code>Env</code>.</li>
        <li>Печать:
        <code>theorem and_comm : (A : Prop) -> (B : Prop) -> (h : And A B) -> And B A</code>.</li>
      </ol>

      <h2>Ключевые решения и почему так</h2>
      <ul>
        <li><strong>de Bruijn-индексы.</strong> α-эквивалентность становится
        структурным равенством, подстановка не зависит от имён; цена — сдвиги и
        аккуратная capture-avoiding подстановка (закрыты тестами).</li>
        <li><strong>Bidirectional <code>infer</code>/<code>check</code>.</strong>
        <code>infer</code> выводит тип, <code>check</code> проверяет против
        ожидаемого; так работают лямбды без аннотаций и аргументы функций.</li>
        <li><strong>Defeq через полную нормализацию.</strong> β-редукция +
        δ-развёртка + α-сравнение. Проще всего и корректно; ограничение —
        возможный рост термов, нет кэша/NbE.</li>
        <li><strong>Церковские кодировки.</strong> <code>And</code>, <code>Or</code>,
        <code>Exists</code>, <code>Eq</code>, множества — обычные определения
        через <code>forall</code>. Индуктивных типов и рекурсии нет.</li>
        <li><strong>Универсумы.</strong> <code>Prop</code> импредикативен
        (<code>j = 0</code> в правиле <code>Pi</code>), <code>Type</code>
        кумулятивен; <code>Sort(n) : Sort(n+1)</code>. <code>theorem</code>
        обязан возвращать пропозицию.</li>
        <li><strong>Явные аргументы.</strong> Нет метапеременных, тактик и
        неявных аргументов: все типы-параметры передаются явно.</li>
      </ul>

      <h2>Точка расширения: команда <code>#print name</code></h2>
      <p>Если попросят показать уже проверенное объявление, изменение
      локализуется в поверхности:</p>
      <table>
        <tr><th>Файл</th><th>Что добавить</th></tr>
        <tr>
          <td><code>src/parser.rs</code></td>
          <td>вариант <code>Command::Print { name, line, col }</code>, ветка в
          <code>parse_query</code> для слова <code>print</code> и печать
          <code>kind name : ty</code> в <code>run_into</code> через
          <code>env.get(&amp;name)</code> (ошибка, если имени нет)</td>
        </tr>
        <tr>
          <td><code>src/main.rs</code>, <code>src/term.rs</code>,
          <code>src/checker.rs</code>, <code>src/env.rs</code></td>
          <td>не меняются: тип уже хранится в <code>Decl</code> и печатается
          <code>display_term</code></td>
        </tr>
      </table>
      <p>А вот <code>let</code> или индуктивные типы затронули бы
      <code>term</code>/<code>checker</code>/<code>env</code> — это другая
      сторона границы.</p>

      <h2>Что показать на защите</h2>
      <pre><code>cargo test
cargo run -- examples/logic.pa
cargo run -- examples/cantor.pa
cargo run -q -- tests/fixtures/bad_proof.pa; echo $?
echo 'theorem bad (A B : Prop) (a : A) : B := a' | cargo run -q; echo $?
cargo run --bin trainer</code></pre>
      <ul>
        <li><code>examples/logic.pa</code> — все 22 декларации проверяются,
        в конце печатаются <code>#check and_comm</code>, <code>#check eq_sym</code>,
        <code>#reduce id</code>.</li>
        <li><code>bad_proof.pa</code> — код возврата 1 и ошибка
        <code>1:1: ошибка: в bad: несовпадение типов: ожидался B, получен A</code>.</li>
        <li>В тренажёре: открыть упражнение, показать цель, подсказку, проверку
        ядром и разбор; в песочнице выполнить <code>#check and_intro</code> и
        <code>#reduce id</code>.</li>
      </ul>
    `,
  },
  {
    id: "defense-qa",
    title: "13. Защита: вопросы и короткие ответы",
    html: `
      <p>Нажми на вопрос, чтобы увидеть короткий ответ. Это ориентир: отвечай
      своими словами и при необходимости показывай файл или запускай команду.</p>

      <details>
        <summary>Почему проверка типов гарантирует корректность доказательства?</summary>
        <p>По Curry–Howard утверждение — тип, доказательство — терм. Ядро знает
        правила для <code>Sort</code>, <code>Pi</code>, <code>Lam</code>,
        <code>App</code>, <code>Var</code>, <code>Const</code> и проверяет, что
        предъявленный терм имеет заявленный тип. Если правила ядра корректны, то
        терм типа <code>A</code> действительно доказывает <code>A</code>. Важно
        честно сказать: корректность самого ядра не доказана формально в Coq/Lean,
        её прикрывают небольшая граница доверия и регрессионные тесты.</p>
      </details>

      <details>
        <summary>Где граница доверия и что будет, если баг в парсере?</summary>
        <p>Доверенные модули — <code>term</code>, <code>checker</code>,
        <code>env</code>. Парсер, CLI и веб-тренажёр недоверенные: парсер строит
        <code>SExpr</code>, после чего <code>elaborate_decl</code> и
        <code>infer</code>/<code>check</code> заново проверяют терм. Баг в
        парсере может привести к неверному разбору, отказу или зависанию, но не
        должен позволить принять неверное доказательство — если только ошибка не
        в самом ядре.</p>
      </details>

      <details>
        <summary>Зачем нужны infer и check? Почему не один алгоритм?</summary>
        <p><code>infer</code> синтезирует тип терма, а <code>check</code>
        проверяет терм против известного типа. Это нужно для лямбд: без
        аннотаций <code>fun x => x</code> не имеет способа узнать тип
        <code>x</code>, но если ожидается <code>A -> A</code>, тип
        <code>x : A</code> берётся из ожидаемого <code>Pi</code>. В
        <code>check</code> для <code>Fun</code> домены берутся из ожидаемого
        типа, а аннотации (если есть) сверяются через defeq; всё остальное
        выводится через <code>infer</code> и сравнивается с ожиданием.</p>
      </details>

      <details>
        <summary>Как работает defeq и какие у него последствия?</summary>
        <p>Defeq — это β-редукция <code>(fun x => b) a ~~> b[x := a]</code>,
        δ-развёртка глобальных <code>Const</code> по телу декларации и
        α-эквивалентность (спасибо de Bruijn). В коде <code>whnf</code> раскрывает
        голову, <code>normalize</code> рекурсивно строит полную нормальную форму,
        <code>def_eq</code> сравнивает формы через <code>alpha_eq</code>.
        Последствия: простота и корректность, но возможный взрыв размера термов
        без кэша; η-эквивалентности и proof irrelevance нет.</p>
      </details>

      <details>
        <summary>Зачем de Bruijn-индексы и как избегается захват переменных?</summary>
        <p>Имена делают α-эквивалентность и подстановку хрупкими: при
        подстановке под binder нужно переименовывать переменные. В de Bruijn
        <code>Var(0)</code> — ближайший binder, поэтому α-равные термы структурно
        равны. <code>shift</code> сдвигает свободные переменные, увеличивая
        отсечку под binder'ами; <code>substitute</code> заменяет
        <code>Var(0)</code>, уменьшает старшие индексы и сдвигает аргумент на
        глубину binder'ов, чтобы избежать захвата. Имена остаются только для
        печати.</p>
      </details>

      <details>
        <summary>Почему Prop импредикативен и зачем Type?</summary>
        <p>Правило для <code>Pi</code>: если домен в <code>Sort(i)</code>, а
        кодомен в <code>Sort(j)</code>, то при <code>j = 0</code> результат в
        <code>Sort(0) = Prop</code>, иначе <code>Sort(max(i, j))</code>. Поэтому
        <code>forall A : Prop, A -> A : Prop</code> и можно квантифицировать по
        всем пропозициям, оставаясь в <code>Prop</code>. <code>Type</code> —
        следующий уровень, чтобы не было парадокса <code>Type : Type</code>:
        <code>Sort(n) : Sort(n+1)</code>. Кумулятивность позволяет
        <code>Sort(i) &lt;= Sort(j)</code> при <code>i &lt;= j</code>.</p>
      </details>

      <details>
        <summary>Почему теорема обязана возвращать Prop?</summary>
        <p>В MiniLean <code>theorem</code> — это утверждение, а не определение
        данных или типа. <code>elaborate_decl</code> проверяет, что тип
        возвращаемого выражения имеет уровень <code>0</code>
        (<code>Sort(0) = Prop</code>), иначе выдаёт «теорема должна утверждать
        пропозицию». Для типов, функций и данных есть <code>def</code>.</p>
      </details>

      <details>
        <summary>Почему <code>axiom boom : False</code> принимается?</summary>
        <p>Это осознанный люк: <code>axiom</code> добавляет декларацию без тела и
        без доказательства, как постулат. После него можно вывести что угодно.
        Ядро не проверяет консистентность библиотеки — это ответственность
        пользователя; в <code>Env</code> у аксиомы <code>body = None</code>,
        поэтому δ-развёртка её не раскрывает. В отчёте это зафиксировано как
        ограничение.</p>
      </details>

      <details>
        <summary>Как ядро проверяет <code>and_comm</code> и <code>eq_sym</code>?</summary>
        <p><code>and_comm</code>: параметры дают <code>A, B : Prop</code>,
        <code>h : And A B</code>; цель <code>And B A</code> — пропозиция.
        <code>and_intro B A</code> ожидает доказательства <code>B</code> и
        <code>A</code>; их дают <code>and_right A B h</code> и
        <code>and_left A B h</code>. Defeq разворачивает <code>And</code>.
        <code>eq_sym</code>: <code>h : Eq A x y</code> применяется к предикату
        <code>P z := Eq A z x</code> и <code>eq_refl A x : P x</code>, результат —
        <code>P y = Eq A y x</code>.</p>
      </details>

      <details>
        <summary>Почему нельзя доказать <code>Not (Not A) -> A</code>?</summary>
        <p>Логика конструктивная: доказательство — программа. Из
        <code>Not (Not A) = (A -> False) -> False</code> нельзя конструктивно
        извлечь доказательство <code>A</code>; это закон снятия двойного
        отрицания, требующий классической аксиомы (как и исключённое третье).
        Конструктивно верно только <code>A -> Not (Not A)</code>. Добавить
        классическую аксиому можно через <code>axiom</code>, но это изменит
        логику и перестанет быть конструктивным доказательством.</p>
      </details>

      <details>
        <summary>Почему нет индуктивных типов и что нужно, чтобы их добавить?</summary>
        <p>Цель проекта — маленькое ядро CoC; данные кодируются по Чёрчу
        (<code>And</code>, <code>Or</code>, <code>Exists</code>). Индуктивные
        типы потребовали бы новых форм термов (например, <code>Nat</code> и
        рекурсор), правил типизации и редукции, проверки позитивности и
        тотальности рекурсии, а также поддержки в <code>parser</code>/<code>env</code>.
        Это заметно расширило бы доверенное ядро; в текущем проекте осознанно
        не делается.</p>
      </details>

      <details>
        <summary>Как добавить команду <code>#print name</code>?</summary>
        <p>Это изменение только поверхности: в <code>src/parser.rs</code>
        добавить <code>Command::Print { name, line, col }</code>, распознать слово
        <code>print</code> в <code>parse_query</code>, а в <code>run_into</code>
        взять <code>env.get(&amp;name)</code> и напечатать
        <code>kind name : ty</code> (или ошибку, если имени нет).
        <code>term</code>/<code>checker</code>/<code>env</code> не меняются:
        тип уже хранится в <code>Decl</code>.</p>
      </details>

      <details>
        <summary>Как устроен тренажёр и как он проверяет упражнения?</summary>
        <p><code>src/bin/trainer.rs</code> — локальный HTTP-сервер: раздаёт
        <code>web/</code> и принимает <code>POST /api/check</code> с исходником.
        На каждый запрос создаётся новый <code>Env</code>, в него проверяется
        <code>web/prelude.pa</code>, затем пользовательский код через тот же
        <code>parser::run_into</code> и настоящее ядро. Ответ — JSON со строками
        деклараций или ошибкой с <code>line:col</code> относительно файла
        пользователя. Упражнение засчитывается, только если ядро напечатало
        теорему с точно ожидаемой сигнатурой цели; прогресс хранится в
        <code>localStorage</code>. Внешних запросов нет.</p>
      </details>

      <details>
        <summary>Что проверяют тесты и чего они не проверяют?</summary>
        <p>Unit-тесты проверяют <code>shift</code>, capture-avoiding подстановку,
        α-равенство, печать, правила вселенных, импредикативность
        <code>Prop</code>, элаборацию <code>id</code>, отказ при неверном типе,
        β-редукцию и δ-развёртку, а также лексер/парсер и
        <code>run_into</code>. Сквозные CLI-тесты проверяют
        <code>examples/logic.pa</code>, отказ на <code>bad_proof.pa</code> и
        неизвестное имя с позицией. Чего не хватает: формального доказательства
        soundness ядра, property-based/fuzz-тестов и тестов на большие термы.
        Тесты — регрессии, а не доказательство корректности.</p>
      </details>

      <details>
        <summary>Какие главные ограничения и что улучшать в первую очередь?</summary>
        <p>Ограничения: нет индуктивных типов/рекурсии/тотальности, нет тактик и
        метапеременных, defeq через полную нормализацию без кэша, ошибки
        типизации указывают на декларацию, а не на подтерм, <code>axiom</code>
        позволяет противоречие, нет импортов/namespace'ов и полиморфизма
        универсумов, структурный subtyping для <code>Pi</code> не реализован,
        контекст <code>O(n)</code> на binder. По приоритету: span'ы в AST для
        точных ошибок, кэш/NbE для нормализации, структурная кумулятивность,
        затем индуктивные типы и тактики — но каждое расширение надо соотносить с
        размером доверенного ядра.</p>
      </details>
    `,
  },
];
