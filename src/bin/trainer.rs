//! Local browser trainer for MiniLean.
//!
//! Serves the static UI from `web/` and exposes one endpoint:
//!
//! ```text
//! POST /api/check   body = MiniLean source
//! ```
//!
//! The prelude is checked silently, then the user's source is checked into the
//! same environment. The response is JSON: either declaration lines or one
//! error with a `line:column` position relative to the user's file.

use std::fs;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::thread;
use std::time::Duration;

use mini_lean::env::Env;
use mini_lean::parser;

fn main() {
    let web_dir = std::env::var("MINILEAN_WEB")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from(concat!(env!("CARGO_MANIFEST_DIR"), "/web")));
    let prelude_path = web_dir.join("prelude.pa");
    let prelude = match fs::read_to_string(&prelude_path) {
        Ok(source) => Arc::new(source),
        Err(error) => fail(format!(
            "не удалось прочитать прелюдию `{}`: {error}",
            prelude_path.display()
        )),
    };

    let mut env = Env::new();
    if let Err(error) = parser::run_into(&mut env, &prelude) {
        fail(format!("прелюдия не проверяется: {error}"));
    }

    let port: u16 = std::env::var("MINILEAN_PORT")
        .ok()
        .and_then(|value| value.parse().ok())
        .unwrap_or(7878);

    let listener = match TcpListener::bind(("127.0.0.1", port)) {
        Ok(listener) => listener,
        Err(error) => fail(format!(
            "не удалось занять порт {port}: {error}\nзадай другой через MINILEAN_PORT"
        )),
    };

    println!("MiniLean trainer");
    println!("  http://127.0.0.1:{port}");
    println!("  веб-корень: {}", web_dir.display());
    println!("  остановить: Ctrl+C");

    for stream in listener.incoming() {
        match stream {
            Ok(stream) => {
                let web_dir = web_dir.clone();
                let prelude = Arc::clone(&prelude);
                thread::spawn(move || {
                    if let Err(error) = handle(stream, &web_dir, prelude.as_str()) {
                        eprintln!("trainer: {error}");
                    }
                });
            }
            Err(error) => eprintln!("trainer: {error}"),
        }
    }
}

fn fail(message: String) -> ! {
    eprintln!("trainer: {message}");
    std::process::exit(1);
}

fn handle(mut stream: TcpStream, web_dir: &Path, prelude: &str) -> std::io::Result<()> {
    stream.set_read_timeout(Some(Duration::from_secs(10)))?;
    let mut reader = BufReader::new(stream.try_clone()?);

    let mut request_line = String::new();
    if reader.read_line(&mut request_line)? == 0 {
        return Ok(());
    }
    let mut parts = request_line.split_whitespace();
    let method = parts.next().unwrap_or("").to_string();
    let target = parts.next().unwrap_or("/").to_string();

    let mut content_length = 0usize;
    loop {
        let mut line = String::new();
        if reader.read_line(&mut line)? == 0 {
            break;
        }
        if line == "\r\n" || line == "\n" {
            break;
        }
        if let Some((name, value)) = line.split_once(':') {
            if name.eq_ignore_ascii_case("content-length") {
                content_length = value.trim().parse().unwrap_or(0);
            }
        }
    }

    if content_length > 1_000_000 {
        return send(
            &mut stream,
            "413 Payload Too Large",
            "text/plain; charset=utf-8",
            "файл слишком большой".as_bytes(),
        );
    }

    let mut body = vec![0u8; content_length];
    if content_length > 0 {
        reader.read_exact(&mut body)?;
    }

    let path = target.split('?').next().unwrap_or("/");
    match (method.as_str(), path) {
        ("GET", "/api/health") => send_json(&mut stream, "{\"ok\":true}"),
        ("POST", "/api/check") => {
            let source = String::from_utf8_lossy(&body);
            let mut env = Env::new();
            let result = parser::run_into(&mut env, prelude)
                .and_then(|_| parser::run_into(&mut env, &source));
            match result {
                Ok(lines) => send_json(&mut stream, &json_ok(&lines)),
                Err(error) => send_json(&mut stream, &json_error(&error.to_string())),
            }
        }
        ("GET", "/") => serve_file(&mut stream, &web_dir.join("index.html")),
        ("GET", _) => serve_static(&mut stream, web_dir, path),
        _ => send(
            &mut stream,
            "405 Method Not Allowed",
            "text/plain; charset=utf-8",
            "метод не поддерживается".as_bytes(),
        ),
    }
}

fn serve_static(stream: &mut TcpStream, web_dir: &Path, path: &str) -> std::io::Result<()> {
    let relative = path.trim_start_matches('/');
    if relative.is_empty() || relative.contains("..") || relative.contains('\\') {
        return not_found(stream);
    }
    serve_file(stream, &web_dir.join(relative))
}

fn serve_file(stream: &mut TcpStream, path: &Path) -> std::io::Result<()> {
    match fs::read(path) {
        Ok(bytes) => send(stream, "200 OK", content_type(path), &bytes),
        Err(_) => not_found(stream),
    }
}

fn not_found(stream: &mut TcpStream) -> std::io::Result<()> {
    send(
        stream,
        "404 Not Found",
        "text/plain; charset=utf-8",
        "не найдено".as_bytes(),
    )
}

fn content_type(path: &Path) -> &'static str {
    match path.extension().and_then(|extension| extension.to_str()) {
        Some("html") => "text/html; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("js") => "text/javascript; charset=utf-8",
        Some("json") => "application/json; charset=utf-8",
        Some("pa") => "text/plain; charset=utf-8",
        Some("svg") => "image/svg+xml",
        Some("ico") => "image/x-icon",
        _ => "application/octet-stream",
    }
}

fn send(
    stream: &mut TcpStream,
    status: &str,
    content_type: &str,
    body: &[u8],
) -> std::io::Result<()> {
    write!(
        stream,
        "HTTP/1.1 {status}\r\nContent-Type: {content_type}\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n",
        body.len()
    )?;
    stream.write_all(body)?;
    stream.flush()
}

fn send_json(stream: &mut TcpStream, body: &str) -> std::io::Result<()> {
    send(stream, "200 OK", "application/json; charset=utf-8", body.as_bytes())
}

fn json_ok(lines: &[String]) -> String {
    let items: Vec<String> = lines
        .iter()
        .map(|line| format!("\"{}\"", json_escape(line)))
        .collect();
    format!("{{\"ok\":true,\"lines\":[{}]}}", items.join(","))
}

fn json_error(message: &str) -> String {
    format!(
        "{{\"ok\":false,\"error\":\"{}\"}}",
        json_escape(message)
    )
}

fn json_escape(input: &str) -> String {
    let mut out = String::with_capacity(input.len() + 8);
    for character in input.chars() {
        match character {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            character if (character as u32) < 0x20 => {
                out.push_str(&format!("\\u{:04x}", character as u32));
            }
            character => out.push(character),
        }
    }
    out
}
