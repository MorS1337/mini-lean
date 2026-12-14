//! `minilean` command line entry point.

use std::io::Read;
use std::process::ExitCode;

fn main() -> ExitCode {
    let arguments: Vec<String> = std::env::args().skip(1).collect();
    let source = match arguments.as_slice() {
        [] => {
            let mut buffer = String::new();
            if let Err(error) = std::io::stdin().read_to_string(&mut buffer) {
                eprintln!("minilean: не удалось прочитать стандартный ввод: {error}");
                return ExitCode::FAILURE;
            }
            buffer
        }
        [path] => match std::fs::read_to_string(path) {
            Ok(source) => source,
            Err(error) => {
                eprintln!("minilean: не удалось прочитать `{path}`: {error}");
                return ExitCode::FAILURE;
            }
        },
        _ => {
            eprintln!("использование: minilean [файл]");
            return ExitCode::FAILURE;
        }
    };

    match mini_lean::parser::run_source(&source) {
        Ok(lines) => {
            for line in lines {
                println!("{line}");
            }
            ExitCode::SUCCESS
        }
        Err(error) => {
            eprintln!("{error}");
            ExitCode::FAILURE
        }
    }
}
