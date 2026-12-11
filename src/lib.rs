//! MiniLean: a small dependently typed proof assistant.
//!
//! The library is split into a trusted kernel and a surface layer:
//!
//! * [`term`] — core terms with de Bruijn indices, shifting and substitution;
//! * [`env`] — global declarations (`def`, `theorem`, `axiom`);
//! * [`surface`] — human-readable syntax tree;
//! * [`checker`] — elaboration and type checking from surface syntax to core.

pub mod checker;
pub mod env;
pub mod parser;
pub mod surface;
pub mod term;
