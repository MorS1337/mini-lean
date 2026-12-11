//! Core terms of a small calculus of constructions.
//!
//! Terms use de Bruijn indices, so alpha-equivalent terms are structurally
//! equal and binders only keep a name for pretty printing.

/// Internal universe index. `Sort(0)` is `Prop`, `Sort(1)` is `Type`,
/// `Sort(2)` is `Type 1`, and so on.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Term {
    Sort(u32),
    Var(usize),
    Pi(String, Box<Term>, Box<Term>),
    Lam(String, Box<Term>, Box<Term>),
    App(Box<Term>, Box<Term>),
    Const(String),
}

impl Term {
    pub fn pi(name: impl Into<String>, domain: Term, codomain: Term) -> Term {
        Term::Pi(name.into(), Box::new(domain), Box::new(codomain))
    }

    pub fn lam(name: impl Into<String>, domain: Term, body: Term) -> Term {
        Term::Lam(name.into(), Box::new(domain), Box::new(body))
    }

    pub fn app(function: Term, argument: Term) -> Term {
        Term::App(Box::new(function), Box::new(argument))
    }

    fn precedence(&self) -> u8 {
        match self {
            Term::Pi(..) | Term::Lam(..) => 0,
            Term::App(..) => 1,
            Term::Sort(_) | Term::Var(_) | Term::Const(_) => 2,
        }
    }
}

/// Shift all free variables by `by`. Binders increase the cutoff.
pub fn shift(term: &Term, by: usize) -> Term {
    shift_at(term, by, 0)
}

fn shift_at(term: &Term, by: usize, cutoff: usize) -> Term {
    match term {
        Term::Sort(level) => Term::Sort(*level),
        Term::Var(index) if *index >= cutoff => Term::Var(index + by),
        Term::Var(index) => Term::Var(*index),
        Term::Pi(name, domain, codomain) => Term::Pi(
            name.clone(),
            Box::new(shift_at(domain, by, cutoff)),
            Box::new(shift_at(codomain, by, cutoff + 1)),
        ),
        Term::Lam(name, domain, body) => Term::Lam(
            name.clone(),
            Box::new(shift_at(domain, by, cutoff)),
            Box::new(shift_at(body, by, cutoff + 1)),
        ),
        Term::App(function, argument) => Term::App(
            Box::new(shift_at(function, by, cutoff)),
            Box::new(shift_at(argument, by, cutoff)),
        ),
        Term::Const(name) => Term::Const(name.clone()),
    }
}

/// Substitute `argument` for the outermost bound variable of `term`.
pub fn substitute_top(term: &Term, argument: &Term) -> Term {
    substitute(term, argument, 0)
}

fn substitute(term: &Term, argument: &Term, depth: usize) -> Term {
    match term {
        Term::Var(index) if *index == depth => shift(argument, depth),
        Term::Var(index) if *index > depth => Term::Var(index - 1),
        Term::Var(index) => Term::Var(*index),
        Term::Sort(level) => Term::Sort(*level),
        Term::Pi(name, domain, codomain) => Term::Pi(
            name.clone(),
            Box::new(substitute(domain, argument, depth)),
            Box::new(substitute(codomain, argument, depth + 1)),
        ),
        Term::Lam(name, domain, body) => Term::Lam(
            name.clone(),
            Box::new(substitute(domain, argument, depth)),
            Box::new(substitute(body, argument, depth + 1)),
        ),
        Term::App(function, argument_term) => Term::App(
            Box::new(substitute(function, argument, depth)),
            Box::new(substitute(argument_term, argument, depth)),
        ),
        Term::Const(name) => Term::Const(name.clone()),
    }
}

/// Structural equality that ignores binder names.
pub fn alpha_eq(left: &Term, right: &Term) -> bool {
    match (left, right) {
        (Term::Sort(a), Term::Sort(b)) => a == b,
        (Term::Var(a), Term::Var(b)) => a == b,
        (Term::Pi(_, a1, b1), Term::Pi(_, a2, b2))
        | (Term::Lam(_, a1, b1), Term::Lam(_, a2, b2)) => {
            alpha_eq(a1, a2) && alpha_eq(b1, b2)
        }
        (Term::App(f1, a1), Term::App(f2, a2)) => alpha_eq(f1, f2) && alpha_eq(a1, a2),
        (Term::Const(a), Term::Const(b)) => a == b,
        _ => false,
    }
}

/// Render a term using the binder names stored in the term. Variables that
/// escape their binder are printed as `#n` de Bruijn indices.
pub fn display_term(term: &Term) -> String {
    display_term_in(term, &[])
}

/// Render a term whose free variables live in a named context. `names` is
/// ordered outermost first, so `Var(0)` is `names.last()`.
pub fn display_term_in(term: &Term, names: &[String]) -> String {
    let mut printer = Printer {
        names: names.to_vec(),
        out: String::new(),
    };
    printer.term(term, 0);
    printer.out
}

struct Printer {
    names: Vec<String>,
    out: String,
}

impl Printer {
    fn term(&mut self, term: &Term, min_precedence: u8) {
        let parenthesize = term.precedence() < min_precedence;
        if parenthesize {
            self.out.push('(');
        }
        match term {
            Term::Sort(0) => self.out.push_str("Prop"),
            Term::Sort(1) => self.out.push_str("Type"),
            Term::Sort(level) => {
                self.out.push_str("Type ");
                self.out.push_str(&(level - 1).to_string());
            }
            Term::Var(index) => {
                if let Some(position) = self.names.len().checked_sub(index + 1) {
                    self.out.push_str(&self.names[position]);
                } else {
                    self.out.push('#');
                    self.out.push_str(&index.to_string());
                }
            }
            Term::Pi(name, domain, codomain) => {
                if name == "_" {
                    self.term(domain, 1);
                    self.out.push_str(" -> ");
                    self.names.push("_".to_string());
                    self.term(codomain, 0);
                    self.names.pop();
                } else {
                    self.out.push('(');
                    self.out.push_str(name);
                    self.out.push_str(" : ");
                    self.term(domain, 0);
                    self.out.push_str(") -> ");
                    self.names.push(name.clone());
                    self.term(codomain, 0);
                    self.names.pop();
                }
            }
            Term::Lam(name, domain, body) => {
                self.out.push_str("fun ");
                self.out.push_str(name);
                self.out.push_str(" : ");
                self.term(domain, 1);
                self.out.push_str(" => ");
                self.names.push(name.clone());
                self.term(body, 0);
                self.names.pop();
            }
            Term::App(function, argument) => {
                self.term(function, 1);
                self.out.push(' ');
                self.term(argument, 2);
            }
            Term::Const(name) => self.out.push_str(name),
        }
        if parenthesize {
            self.out.push(')');
        }
    }
}

impl std::fmt::Display for Term {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(formatter, "{}", display_term(self))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn shift_skips_bound_variables() {
        // fun x : Prop => #1  ==>  fun x : Prop => #2
        let term = Term::lam("x", Term::Sort(0), Term::Var(1));
        let shifted = shift(&term, 1);
        assert_eq!(shifted, Term::lam("x", Term::Sort(0), Term::Var(2)));

        // fun x : Prop => #0 stays #0
        let term = Term::lam("x", Term::Sort(0), Term::Var(0));
        assert_eq!(shift(&term, 1), term);
    }

    #[test]
    fn substitution_avoids_capture() {
        // (fun y => #1)[x := a]  ~~>  fun y => a
        let body = Term::lam("y", Term::Sort(0), Term::Var(1));
        let result = substitute_top(&body, &Term::Const("a".to_string()));
        assert_eq!(
            result,
            Term::lam("y", Term::Sort(0), Term::Const("a".to_string()))
        );

        // A free variable substituted under a binder must keep its distance:
        // (fun y => #1)[x := #0]  ~~>  fun y => #1
        let result = substitute_top(&body, &Term::Var(0));
        assert_eq!(result, body);
    }

    #[test]
    fn alpha_equality_ignores_names() {
        let left = Term::lam("x", Term::Sort(0), Term::Var(0));
        let right = Term::lam("y", Term::Sort(0), Term::Var(0));
        assert!(alpha_eq(&left, &right));
    }

    #[test]
    fn printer_restores_names() {
        let term = Term::lam(
            "A",
            Term::Sort(1),
            Term::lam("x", Term::Var(0), Term::Var(0)),
        );
        assert_eq!(display_term(&term), "fun A : Type => fun x : A => x");
    }
}
