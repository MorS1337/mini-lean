# MiniLean

A small dependently typed proof assistant in Rust: a Lean-like kernel where
propositions are types and proofs are terms (Curry–Howard).

Course project reports (in Russian): [`docs/reports/`](docs/reports/).

It is deliberately small enough to read in one sitting:

- calculus of constructions core: `Sort`, `Pi`, `Lam`, `App`, `Const`;
- de Bruijn indices, capture-avoiding substitution, beta/delta reduction;
- bidirectional type checker (`infer` / `check`) with definitional equality;
- impredicative `Prop` and a cumulative `Type` hierarchy;
- Lean-ish surface syntax, `#check` and `#reduce`;
- logic library encoded with Church encodings (no built-in inductives).

## Quick start

Requires a stable Rust toolchain.

```console
$ cargo run -- examples/logic.pa
def id : (A : Type) -> (x : A) -> A
...
theorem and_comm : (A : Prop) -> (B : Prop) -> (h : And A B) -> And B A
...
and_comm : (A : Prop) -> (B : Prop) -> (h : And A B) -> And B A
id ==> fun A : Type => fun x : A => x
```

Read from standard input when no file is given:

```console
$ echo 'theorem t (A : Prop) (a : A) : A := a' | cargo run -q
theorem t : (A : Prop) -> (a : A) -> A
```

Run the tests:

```console
$ cargo test
```

## Language

```lean
def id (A : Type) (x : A) : A := x

def And (A B : Prop) : Prop := forall C : Prop, (A -> B -> C) -> C

theorem and_comm (A B : Prop) (h : And A B) : And B A :=
  and_intro B A (and_right A B h) (and_left A B h)

#check and_comm
#reduce id
```

Commands: `def`, `theorem` (the type must be a proposition), `axiom`,
`#check`, `#reduce`. Comments start with `--`.

## Architecture

| File | Responsibility | Trusted? |
|------|----------------|----------|
| `src/term.rs` | core terms, shifting, substitution, pretty printing | yes |
| `src/checker.rs` | elaboration, `infer`/`check`, WHNF, normal form, defeq | yes |
| `src/env.rs` | global declarations and duplicate detection | yes |
| `src/surface.rs` | surface AST | no |
| `src/parser.rs` | lexer, parser, command runner | no |
| `src/main.rs` | file/stdin CLI and exit codes | no |
| `examples/logic.pa` | standard-library-style logic proofs | no |

The kernel only trusts `term`, `checker` and `env`; the parser can produce
garbage and the kernel still rejects it.

## Known limitations

- No inductive types, recursion or termination checking: data types must be
  Church-encoded, so proofs about `Nat`/`List` are possible but unreadable.
- No metavariables or tactics. Lambdas without annotations can only be checked
  against an expected function type, never inferred.
- `Prop` is impredicative; `Type` levels are cumulative but not polymorphic.
- Axioms are accepted by design and can make the logic inconsistent
  (`axiom boom : False` is allowed).
- Errors point at the declaration/command, not at the exact subterm.
