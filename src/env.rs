//! Global environment: every checked declaration lives here exactly once.

use std::collections::HashMap;

use crate::term::Term;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DeclKind {
    Def,
    Theorem,
    Axiom,
}

impl DeclKind {
    pub fn keyword(self) -> &'static str {
        match self {
            DeclKind::Def => "def",
            DeclKind::Theorem => "theorem",
            DeclKind::Axiom => "axiom",
        }
    }
}

#[derive(Clone, Debug)]
pub struct Decl {
    pub name: String,
    pub kind: DeclKind,
    pub ty: Term,
    /// Always a lambda over the declaration parameters, so `Const` unfolding
    /// can beta-reduce with ordinary application.
    pub body: Option<Term>,
}

#[derive(Default)]
pub struct Env {
    declarations: Vec<Decl>,
    index: HashMap<String, usize>,
}

impl Env {
    pub fn new() -> Env {
        Env::default()
    }

    pub fn get(&self, name: &str) -> Option<&Decl> {
        self.index.get(name).map(|&position| &self.declarations[position])
    }

    pub fn body(&self, name: &str) -> Option<&Term> {
        self.get(name).and_then(|declaration| declaration.body.as_ref())
    }

    pub fn insert(&mut self, declaration: Decl) -> Result<(), String> {
        if self.index.contains_key(&declaration.name) {
            return Err(format!("`{}` is already declared", declaration.name));
        }
        self.index
            .insert(declaration.name.clone(), self.declarations.len());
        self.declarations.push(declaration);
        Ok(())
    }

    pub fn iter(&self) -> impl Iterator<Item = &Decl> {
        self.declarations.iter()
    }

    pub fn len(&self) -> usize {
        self.declarations.len()
    }

    pub fn is_empty(&self) -> bool {
        self.declarations.is_empty()
    }
}
