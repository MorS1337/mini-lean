use std::process::Command;

fn minilean() -> Command {
    Command::new(env!("CARGO_BIN_EXE_minilean"))
}

#[test]
fn checks_the_logic_library_end_to_end() {
    let output = minilean()
        .arg("examples/logic.pa")
        .output()
        .expect("failed to run minilean");
    let stdout = String::from_utf8_lossy(&output.stdout);
    let stderr = String::from_utf8_lossy(&output.stderr);

    assert!(output.status.success(), "stderr was: {stderr}");
    assert!(stdout.contains("theorem and_comm"));
    assert!(stdout.contains("theorem or_comm"));
    assert!(stdout.contains("theorem eq_trans"));
    assert!(stdout.contains("and_comm :"));
    assert!(stdout.contains("id ==> fun A : Type => fun x : A => x"));
}

#[test]
fn rejects_an_ill_typed_proof() {
    let output = minilean()
        .arg("tests/fixtures/bad_proof.pa")
        .output()
        .expect("failed to run minilean");
    let stderr = String::from_utf8_lossy(&output.stderr);

    assert!(!output.status.success());
    assert!(stderr.starts_with("1:1:"), "stderr was: {stderr}");
    assert!(stderr.contains("несовпадение типов"), "stderr was: {stderr}");
    assert!(stderr.contains("bad"), "stderr was: {stderr}");
}

#[test]
fn reports_unknown_names_with_a_position() {
    let output = minilean()
        .arg("tests/fixtures/unknown_name.pa")
        .output()
        .expect("failed to run minilean");
    let stderr = String::from_utf8_lossy(&output.stderr);

    assert!(!output.status.success());
    assert!(stderr.contains("неизвестное имя `missing`"), "stderr was: {stderr}");
    assert!(stderr.starts_with("2:"), "stderr was: {stderr}");
}
