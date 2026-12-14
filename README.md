# MiniLean

Небольшой доказатель теорем на Rust с зависимыми типами: Lean-подобное ядро,
в котором утверждения — это типы, а доказательства — термы (Curry–Howard).

Отчёты по курсовому проекту: [`docs/reports/`](docs/reports/).

Код специально маленький (~1500 строк) и читается целиком:

- ядро calculus of constructions: `Sort`, `Pi`, `Lam`, `App`, `Const`;
- de Bruijn-индексы, capture-avoiding подстановка, β/δ-редукция;
- bidirectional type checker (`infer` / `check`) с дефиниционным равенством;
- импредикативный `Prop` и кумулятивная иерархия `Type`;
- Lean-подобный синтаксис, `#check` и `#reduce`;
- библиотека логики через кодирование Чёрча (встроенных индуктивных типов нет).

## Быстрый старт

Нужен стабильный Rust. Если `cargo` не в PATH после rustup:

```console
$ source "$HOME/.cargo/env"
```

Запуск библиотеки примеров:

```console
$ cargo run -- examples/logic.pa
def id : (A : Type) -> (x : A) -> A
...
theorem and_comm : (A : Prop) -> (B : Prop) -> (h : And A B) -> And B A
...
and_comm : (A : Prop) -> (B : Prop) -> (h : And A B) -> And B A
id ==> fun A : Type => fun x : A => x
```

Без файла программа читает stdin:

```console
$ echo 'theorem t (A : Prop) (a : A) : A := a' | cargo run -q
theorem t : (A : Prop) -> (a : A) -> A
```

Ещё примеры:

- `examples/cantor.pa` — теорема Кантора, диагональное рассуждение, на котором
  держится несчётность `ℝ`;
- `examples/discrete.pa` — дискретная математика: алгебра множеств, законы де
  Моргана, отношения эквивалентности, инъекции, кванторные законы.

```console
$ cargo run -- examples/cantor.pa
$ cargo run -- examples/discrete.pa
```

Тесты:

```console
$ cargo test
```

## Язык

```lean
def id (A : Type) (x : A) : A := x

def And (A B : Prop) : Prop := forall C : Prop, (A -> B -> C) -> C

theorem and_comm (A B : Prop) (h : And A B) : And B A :=
  and_intro B A (and_right A B h) (and_left A B h)

#check and_comm
#reduce id
```

Команды: `def`, `theorem` (тип обязан быть пропозицией), `axiom`, `#check`,
`#reduce`. Комментарии начинаются с `--`.

## Устройство

| Файл | Ответственность | Доверенный? |
|------|-----------------|-------------|
| `src/term.rs` | термы, сдвиг, подстановка, печать | да |
| `src/checker.rs` | elaboration, `infer`/`check`, WHNF, нормальная форма, defeq | да |
| `src/env.rs` | глобальные декларации, запрет дублей | да |
| `src/surface.rs` | поверхностное AST | нет |
| `src/parser.rs` | лексер, парсер, запуск файла | нет |
| `src/main.rs` | CLI: файл/stdin и коды возврата | нет |
| `examples/logic.pa` | библиотека логических доказательств | нет |

Ядро доверяет только `term`, `checker` и `env`; парсер может произвести
что угодно, ядро всё равно отвергнет неверный терм.

## Известные ограничения

- Нет индуктивных типов, рекурсии и проверки тотальности: данные приходится
  кодировать по Чёрчу, поэтому доказательства про `Nat`/`List` нечитаемы.
- Нет метапеременных и тактик. Лямбда без аннотации проверяется только против
  известного функционального типа и не выводится сама.
- `Prop` импредикативен; уровни `Type` кумулятивны, но не полиморфны.
- `axiom` принимается намеренно и может сделать логику противоречивой
  (`axiom boom : False` — разрешено).
- Ошибки указывают на декларацию/команду, а не на конкретный подтерм.
