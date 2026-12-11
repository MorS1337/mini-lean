//! Surface syntax: what the user writes, before names are resolved to de
//! Bruijn indices and before types are checked.

#[derive(Clone, Debug)]
pub struct Binder {
    pub name: String,
    /// `None` only for `fun x => ...`; the type is then taken from the
    /// expected function type.
    pub ty: Option<SExpr>,
}

#[derive(Clone, Debug)]
pub enum SExpr {
    /// A local variable or a global declaration; resolution happens during
    /// elaboration.
    Var(String),
    /// `Prop` is `Sort(0)`, `Type` is `Sort(1)`, `Type n` is `Sort(n + 1)`.
    Sort(u32),
    /// `forall x : A, B` and `A -> B` (the latter with binder name `_`).
    Pi(String, Box<SExpr>, Box<SExpr>),
    /// `fun x => body` or `fun (x : A) => body`.
    Fun(Vec<Binder>, Box<SExpr>),
    App(Box<SExpr>, Box<SExpr>),
}

impl SExpr {
    pub fn pi(name: impl Into<String>, domain: SExpr, codomain: SExpr) -> SExpr {
        SExpr::Pi(name.into(), Box::new(domain), Box::new(codomain))
    }

    pub fn app(function: SExpr, argument: SExpr) -> SExpr {
        SExpr::App(Box::new(function), Box::new(argument))
    }
}
