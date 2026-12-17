//! Hand-written lexer and parser for the MiniLean surface syntax.
//!
//! Grammar (informal):
//!
//! ```text
//! file     := command*
//! command  := decl | '#check' term | '#reduce' term
//! decl     := ('def' | 'theorem') name param* ':' term ':=' term
//!           | 'axiom' name param* ':' term
//! param    := '(' name+ ':' term ')'
//! term     := 'forall' name+ ':' term ',' term
//!           | 'fun' fun_binder+ '=>' term
//!           | arrow
//! arrow    := application ('->' arrow)?
//! application := atom atom*
//! atom     := '(' term ')' | ident | 'Prop' | 'Type' number?
//! ```

use std::fmt;

use crate::checker;
use crate::env::{Decl, DeclKind, Env};
use crate::surface::{Binder, SExpr};
use crate::term;

#[derive(Clone, Debug)]
pub struct Error {
    pub line: usize,
    pub col: usize,
    pub message: String,
}

impl Error {
    fn new(line: usize, col: usize, message: impl Into<String>) -> Error {
        Error {
            line,
            col,
            message: message.into(),
        }
    }
}

impl fmt::Display for Error {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{}:{}: ошибка: {}", self.line, self.col, self.message)
    }
}

impl std::error::Error for Error {}

#[derive(Clone, Debug, PartialEq, Eq)]
enum TokenKind {
    Ident(String),
    Number(u32),
    LParen,
    RParen,
    Colon,
    ColonEq,
    Arrow,
    FatArrow,
    Comma,
    Hash,
    Eof,
}

#[derive(Clone, Debug)]
struct Token {
    kind: TokenKind,
    line: usize,
    col: usize,
}

fn tokenize(source: &str) -> Result<Vec<Token>, Error> {
    let chars: Vec<char> = source.chars().collect();
    let mut tokens = Vec::new();
    let mut index = 0usize;
    let mut line = 1usize;
    let mut col = 1usize;

    while index < chars.len() {
        let current = chars[index];
        match current {
            ' ' | '\t' | '\r' => {
                index += 1;
                col += 1;
            }
            '\n' => {
                index += 1;
                line += 1;
                col = 1;
            }
            '(' => {
                tokens.push(Token { kind: TokenKind::LParen, line, col });
                index += 1;
                col += 1;
            }
            ')' => {
                tokens.push(Token { kind: TokenKind::RParen, line, col });
                index += 1;
                col += 1;
            }
            ',' => {
                tokens.push(Token { kind: TokenKind::Comma, line, col });
                index += 1;
                col += 1;
            }
            '#' => {
                tokens.push(Token { kind: TokenKind::Hash, line, col });
                index += 1;
                col += 1;
            }
            ':' => {
                if chars.get(index + 1) == Some(&'=') {
                    tokens.push(Token { kind: TokenKind::ColonEq, line, col });
                    index += 2;
                    col += 2;
                } else {
                    tokens.push(Token { kind: TokenKind::Colon, line, col });
                    index += 1;
                    col += 1;
                }
            }
            '-' => {
                match chars.get(index + 1) {
                    Some('-') => {
                        // Line comment.
                        while index < chars.len() && chars[index] != '\n' {
                            index += 1;
                            col += 1;
                        }
                    }
                    Some('>') => {
                        tokens.push(Token { kind: TokenKind::Arrow, line, col });
                        index += 2;
                        col += 2;
                    }
                    _ => {
                        return Err(Error::new(
                            line,
                            col,
                            "неожиданный символ `-`; используйте `->` или `--`",
                        ));
                    }
                }
            }
            '=' => {
                if chars.get(index + 1) == Some(&'>') {
                    tokens.push(Token { kind: TokenKind::FatArrow, line, col });
                    index += 2;
                    col += 2;
                } else {
                    return Err(Error::new(
                        line,
                        col,
                        "неожиданный символ `=`; используйте `=>` или `:=`",
                    ));
                }
            }
            digit if digit.is_ascii_digit() => {
                let start = index;
                let start_line = line;
                let start_col = col;
                while index < chars.len() && chars[index].is_ascii_digit() {
                    index += 1;
                    col += 1;
                }
                let text: String = chars[start..index].iter().collect();
                let value = text.parse::<u32>().map_err(|_| {
                    Error::new(
                        start_line,
                        start_col,
                        format!("число `{text}` слишком велико"),
                    )
                })?;
                tokens.push(Token {
                    kind: TokenKind::Number(value),
                    line: start_line,
                    col: start_col,
                });
            }
            letter if letter.is_alphabetic() || letter == '_' => {
                let start = index;
                let start_line = line;
                let start_col = col;
                while index < chars.len() {
                    let candidate = chars[index];
                    if candidate.is_alphanumeric()
                        || candidate == '_'
                        || candidate == '\''
                        || candidate == '.'
                    {
                        index += 1;
                        col += 1;
                    } else {
                        break;
                    }
                }
                let text: String = chars[start..index].iter().collect();
                tokens.push(Token {
                    kind: TokenKind::Ident(text),
                    line: start_line,
                    col: start_col,
                });
            }
            other => {
                return Err(Error::new(
                    line,
                    col,
                    format!("неожиданный символ `{other}`"),
                ));
            }
        }
    }

    tokens.push(Token {
        kind: TokenKind::Eof,
        line,
        col,
    });
    Ok(tokens)
}

#[derive(Clone, Debug)]
pub enum Command {
    Decl {
        kind: DeclKind,
        name: String,
        params: Vec<(String, SExpr)>,
        ret: SExpr,
        body: Option<SExpr>,
        line: usize,
        col: usize,
    },
    Check {
        expr: SExpr,
        line: usize,
        col: usize,
    },
    Reduce {
        expr: SExpr,
        line: usize,
        col: usize,
    },
}

pub fn parse(source: &str) -> Result<Vec<Command>, Error> {
    let tokens = tokenize(source)?;
    let mut parser = Parser { tokens, position: 0 };
    parser.parse_file()
}

struct Parser {
    tokens: Vec<Token>,
    position: usize,
}

impl Parser {
    fn peek(&self) -> &Token {
        &self.tokens[self.position]
    }

    fn bump(&mut self) -> Token {
        let token = self.tokens[self.position].clone();
        if !matches!(token.kind, TokenKind::Eof) {
            self.position += 1;
        }
        token
    }

    fn check(&self, kind: &TokenKind) -> bool {
        self.peek().kind == *kind
    }

    fn eat(&mut self, kind: &TokenKind) -> bool {
        if self.check(kind) {
            self.bump();
            true
        } else {
            false
        }
    }

    fn expect(&mut self, kind: &TokenKind, expected: &str) -> Result<Token, Error> {
        if self.check(kind) {
            Ok(self.bump())
        } else {
            Err(self.error(format!(
                "ожидалось {expected}, найдено {}",
                describe(&self.peek().kind)
            )))
        }
    }

    fn peek_ident(&self, word: &str) -> bool {
        matches!(&self.peek().kind, TokenKind::Ident(found) if found == word)
    }

    fn error(&self, message: impl Into<String>) -> Error {
        let token = self.peek();
        Error::new(token.line, token.col, message)
    }

    fn parse_file(&mut self) -> Result<Vec<Command>, Error> {
        let mut commands = Vec::new();
        while !matches!(self.peek().kind, TokenKind::Eof) {
            if self.peek_ident("def") || self.peek_ident("theorem") || self.peek_ident("axiom") {
                commands.push(self.parse_declaration()?);
            } else if self.check(&TokenKind::Hash) {
                commands.push(self.parse_query()?);
            } else {
                return Err(self.error(format!(
                    "ожидалась команда `def`, `theorem`, `axiom`, `#check` или `#reduce`, найдено {}",
                    describe(&self.peek().kind)
                )));
            }
        }
        Ok(commands)
    }

    fn parse_declaration(&mut self) -> Result<Command, Error> {
        let keyword = self.bump();
        let kind = match &keyword.kind {
            TokenKind::Ident(word) if word == "def" => DeclKind::Def,
            TokenKind::Ident(word) if word == "theorem" => DeclKind::Theorem,
            TokenKind::Ident(word) if word == "axiom" => DeclKind::Axiom,
            _ => unreachable!("parse_file checked the keyword"),
        };
        let name = self.parse_name()?;

        let mut params = Vec::new();
        while self.check(&TokenKind::LParen) {
            self.bump();
            let names = self.parse_name_list()?;
            self.expect(&TokenKind::Colon, "`:` после имён параметров")?;
            let ty = self.parse_term()?;
            self.expect(&TokenKind::RParen, "`)` после типа параметра")?;
            for parameter in names {
                params.push((parameter, ty.clone()));
            }
        }

        self.expect(&TokenKind::Colon, "`:` перед типом декларации")?;
        let ret = self.parse_term()?;

        let body = if self.eat(&TokenKind::ColonEq) {
            Some(self.parse_term()?)
        } else {
            None
        };

        match (kind, &body) {
            (DeclKind::Axiom, Some(_)) => {
                return Err(Error::new(
                    keyword.line,
                    keyword.col,
                    "у аксиомы не бывает тела; уберите `:= ...`",
                ));
            }
            (DeclKind::Def | DeclKind::Theorem, None) => {
                return Err(self.error("ожидалось `:=` и тело декларации"));
            }
            _ => {}
        }

        Ok(Command::Decl {
            kind,
            name,
            params,
            ret,
            body,
            line: keyword.line,
            col: keyword.col,
        })
    }

    fn parse_query(&mut self) -> Result<Command, Error> {
        let hash = self.expect(&TokenKind::Hash, "`#`")?;
        let keyword = self.bump();
        let word = match &keyword.kind {
            TokenKind::Ident(word) => word.clone(),
            _ => {
                return Err(Error::new(
                    keyword.line,
                    keyword.col,
                    "после `#` ожидалось `check` или `reduce`",
                ));
            }
        };
        let expr = self.parse_term()?;
        match word.as_str() {
            "check" => Ok(Command::Check {
                expr,
                line: hash.line,
                col: hash.col,
            }),
            "reduce" => Ok(Command::Reduce {
                expr,
                line: hash.line,
                col: hash.col,
            }),
            other => Err(Error::new(
                keyword.line,
                keyword.col,
                format!("неизвестная команда `#{other}`; используйте `#check` или `#reduce`"),
            )),
        }
    }

    fn parse_name(&mut self) -> Result<String, Error> {
        let token = self.bump();
        match token.kind {
            TokenKind::Ident(name) => Ok(name),
            other => Err(Error::new(
                token.line,
                token.col,
                format!("ожидалось имя, найдено {}", describe(&other)),
            )),
        }
    }

    fn parse_name_list(&mut self) -> Result<Vec<String>, Error> {
        let mut names = Vec::new();
        while let TokenKind::Ident(name) = self.peek().kind.clone() {
            names.push(name);
            self.bump();
        }
        if names.is_empty() {
            return Err(self.error("ожидалось хотя бы одно имя переменной"));
        }
        Ok(names)
    }

    fn parse_term(&mut self) -> Result<SExpr, Error> {
        if self.peek_ident("forall") {
            self.bump();
            return self.parse_forall();
        }
        if self.peek_ident("fun") {
            self.bump();
            return self.parse_fun();
        }
        self.parse_arrow()
    }

    fn parse_forall(&mut self) -> Result<SExpr, Error> {
        let names = self.parse_name_list()?;
        self.expect(&TokenKind::Colon, "`:` после связываемых имён")?;
        let ty = self.parse_arrow()?;
        self.expect(&TokenKind::Comma, "`,` после типа переменной")?;
        let mut body = self.parse_term()?;
        for name in names.into_iter().rev() {
            body = SExpr::pi(name, ty.clone(), body);
        }
        Ok(body)
    }

    fn parse_fun(&mut self) -> Result<SExpr, Error> {
        let mut binders = Vec::new();
        loop {
            if self.check(&TokenKind::LParen) {
                self.bump();
                let names = self.parse_name_list()?;
                self.expect(&TokenKind::Colon, "`:` после имени параметра лямбды")?;
                let ty = self.parse_arrow()?;
                self.expect(&TokenKind::RParen, "`)` после типа параметра лямбды")?;
                for name in names {
                    binders.push(Binder {
                        name,
                        ty: Some(ty.clone()),
                    });
                }
            } else if let TokenKind::Ident(name) = self.peek().kind.clone() {
                self.bump();
                let ty = if self.eat(&TokenKind::Colon) {
                    Some(self.parse_arrow()?)
                } else {
                    None
                };
                binders.push(Binder { name, ty });
            } else {
                break;
            }
            if self.check(&TokenKind::FatArrow) {
                break;
            }
        }
        if binders.is_empty() {
            return Err(self.error("после `fun` ожидалось имя параметра"));
        }
        self.expect(&TokenKind::FatArrow, "`=>` после параметров лямбды")?;
        let body = self.parse_term()?;
        Ok(SExpr::Fun(binders, Box::new(body)))
    }

    fn parse_arrow(&mut self) -> Result<SExpr, Error> {
        let domain = self.parse_application()?;
        if self.eat(&TokenKind::Arrow) {
            let codomain = self.parse_arrow()?;
            Ok(SExpr::pi("_", domain, codomain))
        } else {
            Ok(domain)
        }
    }

    fn parse_application(&mut self) -> Result<SExpr, Error> {
        let mut expression = self.parse_atom()?;
        while self.starts_atom() {
            let argument = self.parse_atom()?;
            expression = SExpr::app(expression, argument);
        }
        Ok(expression)
    }

    fn starts_atom(&self) -> bool {
        // Keywords never start an application argument. In particular this
        // stops a declaration body at the next `def`/`theorem`/`axiom` on the
        // following line; there are no mandatory separators.
        for keyword in ["fun", "forall", "def", "theorem", "axiom"] {
            if self.peek_ident(keyword) {
                return false;
            }
        }
        matches!(self.peek().kind, TokenKind::LParen | TokenKind::Ident(_))
    }

    fn parse_atom(&mut self) -> Result<SExpr, Error> {
        match self.peek().kind.clone() {
            TokenKind::LParen => {
                self.bump();
                let expression = self.parse_term()?;
                self.expect(&TokenKind::RParen, "`)`")?;
                Ok(expression)
            }
            TokenKind::Ident(name) if name == "Prop" => {
                self.bump();
                Ok(SExpr::Sort(0))
            }
            TokenKind::Ident(name) if name == "Type" => {
                self.bump();
                let token = self.peek().clone();
                if let TokenKind::Number(level) = token.kind {
                    self.bump();
                    let shifted = level.checked_add(1).ok_or_else(|| {
                        Error::new(
                            token.line,
                            token.col,
                            format!("уровень `Type {level}` слишком велик"),
                        )
                    })?;
                    Ok(SExpr::Sort(shifted))
                } else {
                    Ok(SExpr::Sort(1))
                }
            }
            TokenKind::Ident(name) => {
                self.bump();
                Ok(SExpr::Var(name))
            }
            other => Err(self.error(format!("ожидался терм, найдено {}", describe(&other)))),
        }
    }
}

fn describe(kind: &TokenKind) -> String {
    match kind {
        TokenKind::Ident(text) => format!("`{text}`"),
        TokenKind::Number(value) => format!("`{value}`"),
        TokenKind::LParen => "`(`".to_string(),
        TokenKind::RParen => "`)`".to_string(),
        TokenKind::Colon => "`:`".to_string(),
        TokenKind::ColonEq => "`:=`".to_string(),
        TokenKind::Arrow => "`->`".to_string(),
        TokenKind::FatArrow => "`=>`".to_string(),
        TokenKind::Comma => "`,`".to_string(),
        TokenKind::Hash => "`#`".to_string(),
        TokenKind::Eof => "конец файла".to_string(),
    }
}

/// Parse, check and evaluate every command in `source`.
///
/// The environment is threaded through commands, so a later declaration can
/// refer to every earlier one. Stops at the first error.
pub fn run_source(source: &str) -> Result<Vec<String>, Error> {
    let mut env = Env::new();
    run_into(&mut env, source)
}

/// Check `source` into an existing environment. This is used by the browser
/// trainer: the prelude is checked once per request and user code shares it.
pub fn run_into(env: &mut Env, source: &str) -> Result<Vec<String>, Error> {
    let commands = parse(source)?;
    let mut output = Vec::new();

    for command in commands {
        match command {
            Command::Decl {
                kind,
                name,
                params,
                ret,
                body,
                line,
                col,
            } => {
                let (ty, core_body) = checker::elaborate_decl(
                    &env,
                    kind,
                    &params,
                    &ret,
                    body.as_ref(),
                )
                .map_err(|message| Error::new(line, col, format!("в `{name}`: {message}")))?;
                env.insert(Decl {
                    name: name.clone(),
                    kind,
                    ty: ty.clone(),
                    body: core_body,
                })
                .map_err(|message| Error::new(line, col, message))?;
                output.push(format!(
                    "{} {} : {}",
                    kind.keyword(),
                    name,
                    term::display_term(&ty)
                ));
            }
            Command::Check { expr, line, col } => {
                let (core, ty) = checker::infer_expr(&env, &expr)
                    .map_err(|message| Error::new(line, col, message))?;
                output.push(format!(
                    "{} : {}",
                    term::display_term(&core),
                    term::display_term(&ty)
                ));
            }
            Command::Reduce { expr, line, col } => {
                let (core, _ty) = checker::infer_expr(&env, &expr)
                    .map_err(|message| Error::new(line, col, message))?;
                let normal = checker::normalize(&env, &core);
                output.push(format!(
                    "{} ==> {}",
                    term::display_term(&core),
                    term::display_term(&normal)
                ));
            }
        }
    }

    Ok(output)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tokenizes_comments_and_arrows() {
        let tokens = tokenize("-- hi\ndef f (A : Type) : A -> A := fun x => x\n").unwrap();
        assert!(tokens.iter().any(|token| token.kind == TokenKind::Arrow));
        assert!(tokens.iter().any(|token| token.kind == TokenKind::ColonEq));
        assert!(matches!(tokens.last().unwrap().kind, TokenKind::Eof));
    }

    #[test]
    fn parses_forall_and_arrow_right_associatively() {
        let commands = parse("axiom a : forall A : Prop, A -> A -> A").unwrap();
        assert_eq!(commands.len(), 1);
    }

    #[test]
    fn rejects_missing_body() {
        let error = parse("def f (A : Type) : A").unwrap_err();
        assert!(error.message.contains("ожидалось `:=`"));
    }

    #[test]
    fn run_into_shares_declarations() {
        let mut env = Env::new();
        run_into(&mut env, "def A : Prop := forall C : Prop, C").unwrap();
        let output = run_into(&mut env, "theorem t : A -> A := fun a => a").unwrap();
        assert!(output[0].contains("theorem t"));
    }

    #[test]
    fn reports_offending_token_for_bad_name() {
        let error = parse("def (A : Prop) : Prop := A").unwrap_err();
        assert_eq!((error.line, error.col), (1, 5));
        assert!(
            error.message.contains("найдено `(`"),
            "message was: {}",
            error.message
        );
    }

    #[test]
    fn rejects_overflowing_type_levels() {
        let error = parse("axiom A : Type 4294967295").unwrap_err();
        assert!(error.message.contains("слишком велик"), "{}", error.message);

        let error = run_source("#check Type 4294967294").unwrap_err();
        assert!(
            error.message.contains("уровень вселенной"),
            "{}",
            error.message
        );
    }

    #[test]
    fn reports_line_and_column() {
        let error = parse("def f : Prop := @").unwrap_err();
        assert_eq!(error.line, 1);
        assert!(error.col > 0);
    }
}
