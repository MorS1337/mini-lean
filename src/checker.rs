//! Elaboration and type checking from surface syntax to core terms.
//!
//! The checker is bidirectional: `infer` synthesizes a type, `check` verifies
//! a term against an expected type. Binders are elaborated into de Bruijn
//! indices; the context stores each binder's type already weakened to the
//! current context, so `Var(i)` is typed by `ctx[len - 1 - i]` directly.

use crate::env::{DeclKind, Env};
use crate::surface::{Binder, SExpr};
use crate::term::{self, Term};

/// Local context: innermost binder last. Every stored type is expressed in
/// the current context.
pub type Ctx = Vec<(String, Term)>;

/// Elaborate a declaration header and body.
///
/// Returns the closed type (a `Pi` over all parameters) and, when present, the
/// closed body (a `Lam` over all parameters).
pub fn elaborate_decl(
    env: &Env,
    kind: DeclKind,
    params: &[(String, SExpr)],
    ret: &SExpr,
    body: Option<&SExpr>,
) -> Result<(Term, Option<Term>), String> {
    let mut ctx = Ctx::new();
    let mut binder_types: Vec<(String, Term)> = Vec::new();

    for (name, type_expr) in params {
        let (ty, _level) = infer_type(env, &ctx, type_expr)?;
        push(&mut ctx, name, &ty);
        binder_types.push((name.clone(), ty));
    }

    let (ret_core, ret_level) = infer_type(env, &ctx, ret)?;
    if kind == DeclKind::Theorem && ret_level != 0 {
        return Err(format!(
            "теорема должна утверждать пропозицию, но `{}` имеет тип `{}`",
            show(&ctx, &ret_core),
            term::display_term(&Term::Sort(ret_level))
        ));
    }

    let mut full_ty = ret_core.clone();
    for (name, ty) in binder_types.iter().rev() {
        full_ty = Term::pi(name.clone(), ty.clone(), full_ty);
    }

    let full_body = match body {
        Some(body_expr) => {
            let mut core = check(env, &ctx, body_expr, &ret_core)?;
            for (name, ty) in binder_types.iter().rev() {
                core = Term::lam(name.clone(), ty.clone(), core);
            }
            Some(core)
        }
        None => None,
    };

    Ok((full_ty, full_body))
}

/// Infer the type of a closed surface expression in the empty context.
pub fn infer_expr(env: &Env, expr: &SExpr) -> Result<(Term, Term), String> {
    infer(env, &Ctx::new(), expr)
}

fn infer(env: &Env, ctx: &Ctx, expr: &SExpr) -> Result<(Term, Term), String> {
    match expr {
        SExpr::Var(name) => {
            if let Some((index, ty)) = lookup(ctx, name) {
                Ok((Term::Var(index), ty.clone()))
            } else if let Some(declaration) = env.get(name) {
                Ok((Term::Const(name.clone()), declaration.ty.clone()))
            } else {
                Err(format!("неизвестное имя `{name}`"))
            }
        }
        SExpr::Sort(level) => {
            let next = (*level)
                .checked_add(1)
                .ok_or_else(|| "уровень вселенной слишком велик".to_string())?;
            Ok((Term::Sort(*level), Term::Sort(next)))
        }
        SExpr::Pi(name, domain, codomain) => {
            let (domain_core, domain_level) = infer_type(env, ctx, domain)?;
            let mut local = ctx.clone();
            push(&mut local, name, &domain_core);
            let (codomain_core, codomain_level) = infer_type(env, &local, codomain)?;
            // Prop is impredicative: a product whose codomain is a proposition
            // is itself a proposition. Otherwise the usual `max` rule applies.
            let result_level = if codomain_level == 0 {
                0
            } else {
                domain_level.max(codomain_level)
            };
            Ok((
                Term::pi(name.clone(), domain_core, codomain_core),
                Term::Sort(result_level),
            ))
        }
        SExpr::Fun(binders, body) => {
            let mut local = ctx.clone();
            let mut domains = Vec::with_capacity(binders.len());
            for binder in binders {
                let Some(annotation) = &binder.ty else {
                    return Err(
                        "не удаётся вывести тип лямбды без аннотаций; используйте её там, \
                         где ожидается функциональный тип"
                            .to_string(),
                    );
                };
                let (domain, _level) = infer_type(env, &local, annotation)?;
                push(&mut local, &binder.name, &domain);
                domains.push(domain);
            }
            let (body_core, body_ty) = infer(env, &local, body)?;
            let mut core = body_core;
            let mut ty = body_ty;
            for (binder, domain) in binders.iter().zip(domains).rev() {
                core = Term::lam(binder.name.clone(), domain.clone(), core);
                ty = Term::pi(binder.name.clone(), domain, ty);
            }
            Ok((core, ty))
        }
        SExpr::App(function, argument) => {
            let (function_core, function_ty) = infer(env, ctx, function)?;
            let reduced = whnf(env, &function_ty);
            let Term::Pi(_, domain, codomain) = reduced else {
                return Err(format!(
                    "нельзя применить терм типа `{}`: это не функциональный тип",
                    show(ctx, &reduced)
                ));
            };
            let argument_core = check(env, ctx, argument, &domain)?;
            let result_ty = term::substitute_top(&codomain, &argument_core);
            Ok((Term::app(function_core, argument_core), result_ty))
        }
    }
}

pub fn check(env: &Env, ctx: &Ctx, expr: &SExpr, expected: &Term) -> Result<Term, String> {
    if let SExpr::Fun(binders, body) = expr {
        if !binders.is_empty() {
            return check_fun(env, ctx, binders, body, expected);
        }
    }

    let (core, actual_ty) = infer(env, ctx, expr)?;
    if is_subtype(env, &actual_ty, expected) {
        Ok(core)
    } else {
        Err(format!(
            "несовпадение типов: ожидался `{}`, получен `{}`",
            show(ctx, expected),
            show(ctx, &actual_ty)
        ))
    }
}

fn check_fun(
    env: &Env,
    ctx: &Ctx,
    binders: &[Binder],
    body: &SExpr,
    expected: &Term,
) -> Result<Term, String> {
    let mut local = ctx.clone();
    let mut expected = expected.clone();
    let mut layers: Vec<(String, Term)> = Vec::with_capacity(binders.len());

    for binder in binders {
        let reduced = whnf(env, &expected);
        let Term::Pi(_, domain, codomain) = reduced else {
            return Err(format!(
                "лямбда проверяется против типа `{}`, но это не функциональный тип",
                show(&local, &expected)
            ));
        };
        if let Some(annotation) = &binder.ty {
            let (annotation_core, _level) = infer_type(env, &local, annotation)?;
            if !def_eq(env, &annotation_core, &domain) {
                return Err(format!(
                    "параметр `{}`: аннотация `{}` не совпадает с ожидаемым типом `{}`",
                    binder.name,
                    show(&local, &annotation_core),
                    show(&local, &domain)
                ));
            }
        }
        push(&mut local, &binder.name, &domain);
        layers.push((binder.name.clone(), *domain));
        expected = *codomain;
    }

    let mut core = check(env, &local, body, &expected)?;
    for (name, domain) in layers.into_iter().rev() {
        core = Term::lam(name, domain, core);
    }
    Ok(core)
}

fn infer_type(env: &Env, ctx: &Ctx, expr: &SExpr) -> Result<(Term, u32), String> {
    let (core, ty) = infer(env, ctx, expr)?;
    let level = as_sort_level(env, ctx, &ty)?;
    Ok((core, level))
}

fn as_sort_level(env: &Env, ctx: &Ctx, ty: &Term) -> Result<u32, String> {
    match whnf(env, ty) {
        Term::Sort(level) => Ok(level),
        other => Err(format!("ожидался тип, но найден `{}`", show(ctx, &other))),
    }
}

fn show(ctx: &Ctx, term: &Term) -> String {
    let names: Vec<String> = ctx.iter().map(|(name, _)| name.clone()).collect();
    term::display_term_in(term, &names)
}

fn lookup<'a>(ctx: &'a Ctx, name: &str) -> Option<(usize, &'a Term)> {
    ctx.iter()
        .enumerate()
        .rev()
        .find(|(_, (binder, _))| binder == name)
        .map(|(position, (_, ty))| (ctx.len() - 1 - position, ty))
}

fn push(ctx: &mut Ctx, name: &str, ty: &Term) {
    for (_, stored) in ctx.iter_mut() {
        *stored = term::shift(stored, 1);
    }
    ctx.push((name.to_string(), term::shift(ty, 1)));
}

/// Weak head normal form: unfold definitions and beta-reduce at the head.
pub fn whnf(env: &Env, term: &Term) -> Term {
    let mut current = term.clone();
    loop {
        match current {
            Term::App(function, argument) => {
                let reduced = whnf(env, &function);
                match reduced {
                    Term::Lam(_, _, body) => {
                        current = term::substitute_top(&body, &argument);
                    }
                    other => return Term::App(Box::new(other), argument),
                }
            }
            Term::Const(name) => match env.body(&name) {
                Some(body) => current = body.clone(),
                None => return Term::Const(name),
            },
            other => return other,
        }
    }
}

/// Full normal form used for definitional equality.
pub fn normalize(env: &Env, term: &Term) -> Term {
    match whnf(env, term) {
        Term::App(function, argument) => Term::App(
            Box::new(normalize(env, &function)),
            Box::new(normalize(env, &argument)),
        ),
        Term::Pi(name, domain, codomain) => Term::Pi(
            name,
            Box::new(normalize(env, &domain)),
            Box::new(normalize(env, &codomain)),
        ),
        Term::Lam(name, domain, body) => Term::Lam(
            name,
            Box::new(normalize(env, &domain)),
            Box::new(normalize(env, &body)),
        ),
        other => other,
    }
}

/// Definitional equality: compare normal forms up to binder names.
pub fn def_eq(env: &Env, left: &Term, right: &Term) -> bool {
    term::alpha_eq(&normalize(env, left), &normalize(env, right))
}

/// Cumulativity: `Sort(i)` is a subtype of `Sort(j)` when `i <= j`.
fn is_subtype(env: &Env, actual: &Term, expected: &Term) -> bool {
    let actual = whnf(env, actual);
    let expected = whnf(env, expected);
    match (&actual, &expected) {
        (Term::Sort(i), Term::Sort(j)) => i <= j,
        _ => def_eq(env, &actual, &expected),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::env::{Decl, DeclKind};
    use crate::surface::SExpr;

    fn var(name: &str) -> SExpr {
        SExpr::Var(name.to_string())
    }

    fn sort(level: u32) -> SExpr {
        SExpr::Sort(level)
    }

    fn pi(name: &str, domain: SExpr, codomain: SExpr) -> SExpr {
        SExpr::Pi(name.to_string(), Box::new(domain), Box::new(codomain))
    }

    #[test]
    fn infers_sort() {
        let env = Env::new();
        let (_core, ty) = infer(&env, &Ctx::new(), &sort(0)).unwrap();
        assert_eq!(ty, Term::Sort(1));

        let (_core, ty) = infer(&env, &Ctx::new(), &sort(1)).unwrap();
        assert_eq!(ty, Term::Sort(2));
    }

    #[test]
    fn rejects_overflowing_sort_level() {
        let env = Env::new();
        let error = infer(&env, &Ctx::new(), &SExpr::Sort(u32::MAX)).unwrap_err();
        assert!(error.contains("уровень вселенной"), "error was: {error}");
    }

    #[test]
    fn prop_is_impredicative() {
        let env = Env::new();
        // forall C : Prop, C -> C  :  Prop
        let expr = pi("C", sort(0), pi("c", var("C"), var("C")));
        let (_core, ty) = infer(&env, &Ctx::new(), &expr).unwrap();
        assert_eq!(ty, Term::Sort(0));
    }

    #[test]
    fn identity_declaration_elaborates() {
        let env = Env::new();
        let params = vec![
            ("A".to_string(), sort(1)),
            ("x".to_string(), var("A")),
        ];
        let (ty, body) =
            elaborate_decl(&env, DeclKind::Def, &params, &var("A"), Some(&var("x"))).unwrap();
        assert_eq!(term::display_term(&ty), "(A : Type) -> (x : A) -> A");
        assert_eq!(
            term::display_term(&body.unwrap()),
            "fun A : Type => fun x : A => x"
        );
    }

    #[test]
    fn rejects_wrong_return_type() {
        let env = Env::new();
        let params = vec![
            ("A".to_string(), sort(0)),
            ("B".to_string(), sort(0)),
            ("a".to_string(), var("A")),
        ];
        let result = elaborate_decl(&env, DeclKind::Theorem, &params, &var("B"), Some(&var("a")));
        assert!(result.is_err());
    }

    #[test]
    fn beta_reduction() {
        let env = Env::new();
        let expression = Term::app(
            Term::lam("x", Term::Sort(0), Term::Var(0)),
            Term::Const("a".to_string()),
        );
        assert_eq!(normalize(&env, &expression), Term::Const("a".to_string()));
    }

    #[test]
    fn definitions_unfold_during_equality() {
        let mut env = Env::new();
        env.insert(Decl {
            name: "Id".to_string(),
            kind: DeclKind::Def,
            ty: Term::pi(
                "A",
                Term::Sort(1),
                Term::pi("x", Term::Var(0), Term::Var(1)),
            ),
            body: Some(Term::lam(
                "A",
                Term::Sort(1),
                Term::lam("x", Term::Var(0), Term::Var(0)),
            )),
        })
        .unwrap();

        let applied = Term::app(
            Term::app(Term::Const("Id".to_string()), Term::Sort(0)),
            Term::Const("a".to_string()),
        );
        assert!(def_eq(&env, &applied, &Term::Const("a".to_string())));
    }
}
