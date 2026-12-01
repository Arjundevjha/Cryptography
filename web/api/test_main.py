from unittest.mock import patch
import pytest
from fastapi.testclient import TestClient
from fastapi import HTTPException
from fastapi import Request
from fastapi.exceptions import RequestValidationError
from api.main import (
    app,
    validation_exception_handler,
    validate_enigma_rotors,
    parse_enigma_positions,
    parse_and_validate_enigma_rings,
    validate_enigma_plugboard,
    get_enigma_reflector_wiring,
    DEFAULT_ALLOWED_ORIGINS,
    is_valid_origin,
    parse_allowed_origins,
    parse_aes_key,
    validate_polybius_key,
    validate_polybius_ciphertext,
    sha256_endpoint,
    Sha256Input,
)

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_security_headers_present():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["Referrer-Policy"] == "strict-origin-when-cross-origin"
    assert response.headers["Permissions-Policy"] == "camera=(), microphone=(), geolocation=()"
    assert response.headers["Strict-Transport-Security"] == "max-age=31536000; includeSubDomains"
    assert response.headers["Content-Security-Policy"] == "default-src 'self'; frame-ancestors 'none'; object-src 'none';"
    assert response.headers["X-Permitted-Cross-Domain-Policies"] == "none"

def test_validate_input_success():
    response = client.post("/api/validate", json={"text": "hello"})
    assert response.status_code == 200
    assert response.json() == {"status": "valid", "length": 5}

def test_validate_input_exceeds_limit():
    long_text = "a" * 501
    response = client.post("/api/validate", json={"text": long_text})
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()

def test_affine_encrypt_success():
    response = client.post("/api/affine/encrypt", json={"plaintext": "ATTACK", "a_key": 5, "b_key": 8})
    assert response.status_code == 200
    # Note: methods/classical/affine.py converts to lowercase, so it returns "izzisg"
    assert response.json() == {"ciphertext": "izzisg"}

def test_affine_decrypt_success():
    response = client.post("/api/affine/decrypt", json={"ciphertext": "izzisg", "a_key": 5, "b_key": 8})
    assert response.status_code == 200
    assert response.json() == {"plaintext": "attack"}

@pytest.mark.parametrize("a_key", [0, 2, 4, 13, 26, 39, 52, -2, -13])
def test_affine_encrypt_non_coprime(a_key):
    response = client.post("/api/affine/encrypt", json={"plaintext": "HELLO", "a_key": a_key, "b_key": 5})
    assert response.status_code == 400
    assert "coprime" in response.json()["detail"].lower()

def test_affine_encrypt_input_too_long():
    long_text = "a" * 501
    response = client.post("/api/affine/encrypt", json={"plaintext": long_text, "a_key": 5, "b_key": 8})
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()

@pytest.mark.parametrize("a_key", [0, 2, 4, 13, 26, 39, 52, -2, -13])
def test_affine_decrypt_non_coprime(a_key):
    response = client.post("/api/affine/decrypt", json={"ciphertext": "HELLO", "a_key": a_key, "b_key": 5})
    assert response.status_code == 400
    assert "coprime" in response.json()["detail"].lower()

@patch("api.main.affine.encrypt")
def test_affine_encrypt_internal_error(mock_encrypt, caplog):
    mock_encrypt.side_effect = RuntimeError("Test internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/affine/encrypt", json={"plaintext": "HELLO", "a_key": 5, "b_key": 8})
    assert response.status_code == 400
    assert response.json() == {"detail": "Encryption failed"}
    assert "Affine encryption error" in caplog.text

@patch("api.main.affine.decrypt")
def test_affine_decrypt_internal_error(mock_decrypt, caplog):
    mock_decrypt.side_effect = RuntimeError("Test internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/affine/decrypt", json={"ciphertext": "HELLO", "a_key": 5, "b_key": 8})
    assert response.status_code == 400
    assert response.json() == {"detail": "Decryption failed"}
    assert "Affine decryption error" in caplog.text



# ==========================================
# SCYTALE TESTS
# ==========================================

def test_scytale_encrypt_success():
    response = client.post("/api/scytale/encrypt", json={"plaintext": "I AM HURT VERY BADLY", "width": 4})
    assert response.status_code == 200
    assert response.json() == {"ciphertext": "I TRA H YDAUV LMREBY"}

def test_scytale_decrypt_success():
    response = client.post("/api/scytale/decrypt", json={"ciphertext": "I TRA H YDAUV LMREBY", "width": 4})
    assert response.status_code == 200
    assert response.json()["plaintext"].startswith("I AM HURT VERY BADLY")

def test_scytale_encrypt_invalid_width():
    response = client.post("/api/scytale/encrypt", json={"plaintext": "HELLO", "width": 1})
    assert response.status_code == 400
    assert "width" in response.json()["detail"].lower()

def test_scytale_decrypt_invalid_width():
    response = client.post("/api/scytale/decrypt", json={"ciphertext": "HELLO", "width": 1})
    assert response.status_code == 400
    assert "width" in response.json()["detail"].lower()

@patch("methods.historical.scytale.encrypt", side_effect=ValueError("Scytale val error"))
def test_scytale_encrypt_value_error(mock_enc):
    response = client.post("/api/scytale/encrypt", json={"plaintext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json()["detail"] == "Scytale val error"

@patch("methods.historical.scytale.encrypt", side_effect=Exception("Scytale error"))
def test_scytale_encrypt_exception(mock_enc, caplog):
    with caplog.at_level("ERROR"):
        response = client.post("/api/scytale/encrypt", json={"plaintext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json()["detail"] == "Encryption failed"
    assert "Scytale encryption error" in caplog.text

@patch("methods.historical.scytale.decrypt", side_effect=ValueError("Scytale dec val error"))
def test_scytale_decrypt_value_error(mock_dec):
    response = client.post("/api/scytale/decrypt", json={"ciphertext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json()["detail"] == "Scytale dec val error"

@patch("methods.historical.scytale.decrypt", side_effect=Exception("Scytale dec error"))
def test_scytale_decrypt_exception(mock_dec, caplog):
    with caplog.at_level("ERROR"):
        response = client.post("/api/scytale/decrypt", json={"ciphertext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json()["detail"] == "Decryption failed"
    assert "Scytale decryption error" in caplog.text


# ==========================================
# POLYBIUS TESTS
# ==========================================

def test_polybius_encrypt_success():
    response = client.post("/api/polybius/encrypt", json={"plaintext": "HELLO"})
    assert response.status_code == 200
    assert response.json() == {"ciphertext": "23 15 31 31 34"}

def test_polybius_decrypt_success():
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15 31 31 34"})
    assert response.status_code == 200
    # Decrypt standard is HELLIO or HELLO (since i and j merge)
    assert response.json()["plaintext"] in ("HELLO", "HELLIO")

def test_polybius_decrypt_invalid_coordinates():
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15 31 3"})
    assert response.status_code == 400
    assert "pairs" in response.json()["detail"].lower()

def test_polybius_decrypt_out_of_range():
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 99 31"})
    assert response.status_code == 400
    assert "between 1 and 5" in response.json()["detail"].lower()

def test_polybius_decrypt_non_numeric():
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "2a 15 31"})
    assert response.status_code == 400
    assert "pairs" in response.json()["detail"].lower()

def test_polybius_encrypt_invalid_key():
    response = client.post("/api/polybius/encrypt", json={"plaintext": "HELLO", "key": "short"})
    assert response.status_code == 400
    assert "25 unique letters" in response.json()["detail"].lower()

def test_polybius_decrypt_invalid_key():
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15", "key": "short"})
    assert response.status_code == 400
    assert "25 unique letters" in response.json()["detail"].lower()

@patch("methods.historical.polybius.encrypt", side_effect=ValueError("Polybius val error"))
def test_polybius_encrypt_value_error(mock_enc):
    response = client.post("/api/polybius/encrypt", json={"plaintext": "HELLO"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Polybius val error"

@patch("methods.historical.polybius.encrypt", side_effect=Exception("Polybius error"))
def test_polybius_encrypt_exception(mock_enc, caplog):
    with caplog.at_level("ERROR"):
        response = client.post("/api/polybius/encrypt", json={"plaintext": "HELLO"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Encryption failed"
    assert "Polybius encryption error" in caplog.text

@patch("methods.historical.polybius.decrypt", side_effect=ValueError("Polybius dec val error"))
def test_polybius_decrypt_value_error(mock_dec):
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Polybius dec val error"

@patch("methods.historical.polybius.decrypt", side_effect=Exception("Polybius dec error"))
def test_polybius_decrypt_exception(mock_dec, caplog):
    with caplog.at_level("ERROR"):
        response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Decryption failed"
    assert "Polybius decryption error" in caplog.text

def test_validate_polybius_key_unit():
    assert validate_polybius_key(None) == "abcdefghiklmnopqrstuvwxyz"
    assert validate_polybius_key("") == "abcdefghiklmnopqrstuvwxyz"
    valid_key = "abcdefghiklmnopqrstuvwxyz"
    assert validate_polybius_key(valid_key) == valid_key
    # Ensure keys containing 'j' or uppercase letters are normalized to 25-character lowercase grids
    key_with_j = "abcdefghjklmnopqrstuvwxyz"
    assert validate_polybius_key(key_with_j) == "abcdefghiklmnopqrstuvwxyz"
    uppercase_key = "ABCDEFGHIKLMNOPQRSTUVWXYZ"
    assert validate_polybius_key(uppercase_key) == "abcdefghiklmnopqrstuvwxyz"

    with pytest.raises(HTTPException) as exc_info:
        validate_polybius_key("shortkey")
    assert exc_info.value.status_code == 400
    assert "25 unique letters" in exc_info.value.detail


def test_polybius_encrypt_decrypt_key_with_j():
    # Encrypting with a key containing 'j' should normalize key and produce valid 1-5 coordinates
    key_with_j = "abcdefghjklmnopqrstuvwxyz"
    enc = client.post("/api/polybius/encrypt", json={"plaintext": "TEST", "key": key_with_j})
    assert enc.status_code == 200
    ciphertext = enc.json()["ciphertext"]

    # Decrypting with the same key should succeed without out-of-bounds coordinate errors
    dec = client.post("/api/polybius/decrypt", json={"ciphertext": ciphertext, "key": key_with_j})
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == "TEST"


def test_validate_polybius_ciphertext_unit():
    validate_polybius_ciphertext("23 15 31 31 34")
    validate_polybius_ciphertext("hello 23 world 15")

    with pytest.raises(HTTPException) as exc1:
        validate_polybius_ciphertext("23 15 31 3")
    assert exc1.value.status_code == 400
    assert "pairs" in exc1.value.detail.lower()

    with pytest.raises(HTTPException) as exc2:
        validate_polybius_ciphertext("23 99 31")
    assert exc2.value.status_code == 400
    assert "between 1 and 5" in exc2.value.detail.lower()


# ==========================================
# ENIGMA TESTS
# ==========================================

def test_enigma_encipher_success():
    response = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": []
    })
    assert response.status_code == 200
    assert response.json()["ciphertext"] != ""

def test_enigma_reciprocity():
    response = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": ["AB", "CD"]
    })
    assert response.status_code == 200
    ciphertext = response.json()["ciphertext"]

    response2 = client.post("/api/enigma/encipher", json={
        "plaintext": ciphertext,
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": ["AB", "CD"]
    })
    assert response2.status_code == 200
    assert response2.json()["ciphertext"] == "HELLO"

@pytest.mark.parametrize("rotors", [
    ["I", "II", "III"],
    ["IV", "V", "VI"],
    ["VII", "VIII", "I"],
    ["II", "IV", "VIII"],
    ["VIII", "VII", "VI"],
    ["III", "I", "V"],
    ["VI", "IV", "II"],
])
def test_validate_enigma_rotors_valid(rotors):
    validate_enigma_rotors(rotors)

@pytest.mark.parametrize("rotors", [
    [],
    ["I"],
    ["I", "II"],
    ["I", "II", "III", "IV"],
])
def test_validate_enigma_rotors_invalid_count(rotors):
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_rotors(rotors)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Exactly 3 rotors must be specified."

@pytest.mark.parametrize("rotors", [
    ["I", "I", "II"],
    ["I", "I", "I"],
    ["V", "III", "V"],
    ["VIII", "VIII", "I"],
])
def test_validate_enigma_rotors_duplicate_rotors(rotors):
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_rotors(rotors)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Duplicate rotors are not allowed."

@pytest.mark.parametrize("rotors,invalid_rotor", [
    (["i", "II", "III"], "i"),
    (["IX", "II", "III"], "IX"),
    (["I", "X", "III"], "X"),
    (["INVALID", "II", "III"], "INVALID"),
    (["1", "2", "3"], "1"),
    (["", "II", "III"], ""),
    ([" I ", "II", "III"], " I "),
    (["I", " II", "III"], " II"),
    (["I", "II", "III "], "III "),
    (["I!", "II", "III"], "I!"),
    (["B", "II", "III"], "B"),
    (["0", "II", "III"], "0"),
])
def test_validate_enigma_rotors_invalid_rotor_type(rotors, invalid_rotor):
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_rotors(rotors)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == f"Invalid rotor '{invalid_rotor}'."

def test_validate_enigma_rotors_error_precedence():
    # 1. Count check priority over duplicates
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_rotors(["I", "I"])
    assert exc_info.value.detail == "Exactly 3 rotors must be specified."

    # 2. Count check priority over invalid rotor
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_rotors(["INVALID"])
    assert exc_info.value.detail == "Exactly 3 rotors must be specified."

    # 3. Duplicate check priority over invalid rotor type
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_rotors(["INVALID", "INVALID", "I"])
    assert exc_info.value.detail == "Duplicate rotors are not allowed."

@pytest.mark.parametrize("rotors,expected_error", [
    (["I", "II"], "exactly 3 rotors"),
    (["I", "I", "II"], "duplicate rotors"),
    (["INVALID", "II", "III"], "invalid rotor"),
    (["i", "ii", "iii"], "invalid rotor 'i'"),
    (["I ", "II", "III"], "invalid rotor 'i '"),
])
def test_enigma_api_rotors_validation(rotors, expected_error):
    response = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": rotors,
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": []
    })
    assert response.status_code == 400
    assert expected_error in response.json()["detail"].lower()


# ==========================================
# ENIGMA HELPER VALIDATION UNIT TESTS
# ==========================================

def test_parse_enigma_positions_valid():
    assert parse_enigma_positions(["A", "B", "C"]) == "ABC"
    assert parse_enigma_positions(["x", "y", "z"]) == "XYZ"

@pytest.mark.parametrize("positions", [
    [],
    ["A"],
    ["A", "B"],
    ["A", "B", "C", "D"],
])
def test_parse_enigma_positions_invalid_count(positions):
    with pytest.raises(HTTPException) as exc_info:
        parse_enigma_positions(positions)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Exactly 3 rotor positions must be specified."

@pytest.mark.parametrize("positions", [
    ["AB", "C", "D"],
    ["1", "B", "C"],
    ["!", "B", "C"],
    ["", "B", "C"],
])
def test_parse_enigma_positions_invalid_characters(positions):
    with pytest.raises(HTTPException) as exc_info:
        parse_enigma_positions(positions)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Rotor positions must be single letters."


def test_parse_and_validate_enigma_rings_valid():
    # Ints 1-26
    assert parse_and_validate_enigma_rings([1, 13, 26]) == [1, 13, 26]
    # String digits 1-26
    assert parse_and_validate_enigma_rings(["1", "13", "26"]) == [1, 13, 26]
    assert parse_and_validate_enigma_rings([" 1 ", " 13 ", " 26 "]) == [1, 13, 26]
    # Single letters A-Z / a-z
    assert parse_and_validate_enigma_rings(["A", "M", "Z"]) == [1, 13, 26]
    assert parse_and_validate_enigma_rings(["a", "m", "z"]) == [1, 13, 26]
    # Mixed
    assert parse_and_validate_enigma_rings([1, "M", "26"]) == [1, 13, 26]

@pytest.mark.parametrize("rings", [
    [],
    ["1"],
    ["1", "2"],
    ["1", "2", "3", "4"],
])
def test_parse_and_validate_enigma_rings_invalid_count(rings):
    with pytest.raises(HTTPException) as exc_info:
        parse_and_validate_enigma_rings(rings)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Exactly 3 ring settings must be specified."

@pytest.mark.parametrize("rings", [
    [0, 1, 2],
    [1, 27, 3],
    [-5, 10, 20],
    ["0", "1", "2"],
    ["1", "27", "3"],
    ["-5", "10", "20"],
    ["AA", "B", "C"],
    ["!", "B", "C"],
    ["", "B", "C"],
    [None, "B", "C"],
    [1.5, 2, 3],
])
def test_parse_and_validate_enigma_rings_invalid_values(rings):
    with pytest.raises(HTTPException) as exc_info:
        parse_and_validate_enigma_rings(rings)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Invalid ring setting"


def test_validate_enigma_plugboard_valid():
    validate_enigma_plugboard([])
    validate_enigma_plugboard(["AB"])
    validate_enigma_plugboard(["AB", "CD", "EF"])
    validate_enigma_plugboard(["ab", "cd"])

@pytest.mark.parametrize("plugboard", [
    ["A"],
    ["ABC"],
    ["A1"],
    ["!@"],
    [""],
])
def test_validate_enigma_plugboard_invalid_format(plugboard):
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_plugboard(plugboard)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Invalid plugboard swap format"

@pytest.mark.parametrize("plugboard", [
    ["AB", "BC"],
    ["AA"],
    ["AB", "BA"],
])
def test_validate_enigma_plugboard_duplicate_connection(plugboard):
    with pytest.raises(HTTPException) as exc_info:
        validate_enigma_plugboard(plugboard)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == "Duplicate plugboard connection"


def test_get_enigma_reflector_wiring_valid():
    assert get_enigma_reflector_wiring(None) == get_enigma_reflector_wiring("B")
    assert get_enigma_reflector_wiring("") == get_enigma_reflector_wiring("B")
    for name in ["A", "B", "C", "B_THIN", "C_THIN", "a", "b", "c", "b_thin", "c_thin"]:
        wiring = get_enigma_reflector_wiring(name)
        assert isinstance(wiring, str)
        assert len(wiring) == 26

@pytest.mark.parametrize("reflector", ["D", "INVALID", "UNKNOWN"])
def test_get_enigma_reflector_wiring_invalid(reflector):
    with pytest.raises(HTTPException) as exc_info:
        get_enigma_reflector_wiring(reflector)
    assert exc_info.value.status_code == 400
    assert exc_info.value.detail == f"Invalid reflector '{reflector}'."

def test_enigma_invalid_plugboard_character():
    response = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": ["A1", "CD"]
    })
    assert response.status_code == 400
    assert "format" in response.json()["detail"].lower()

def test_enigma_duplicate_plugboard_connection():
    response = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": ["AB", "AC"]
    })
    assert response.status_code == 400
    assert "duplicate" in response.json()["detail"].lower()


def test_enigma_encipher_with_reflectors():
    for ref in ["A", "B", "C", "B_THIN", "C_THIN"]:
        response = client.post("/api/enigma/encipher", json={
            "plaintext": "HELLO",
            "rotors": ["I", "II", "III"],
            "positions": ["A", "A", "A"],
            "rings": ["A", "A", "A"],
            "reflector": ref,
            "plugboard": ["AB", "CD"]
        })
        assert response.status_code == 200
        assert "ciphertext" in response.json()
        assert len(response.json()["ciphertext"]) == 5


def test_parse_enigma_positions_helper():
    assert parse_enigma_positions(["a", "B", "c"]) == "ABC"
    with pytest.raises(HTTPException) as exc_info1:
        parse_enigma_positions(["A", "B"])
    assert exc_info1.value.status_code == 400
    assert "3 rotor positions" in exc_info1.value.detail.lower()

    with pytest.raises(HTTPException) as exc_info2:
        parse_enigma_positions(["A", "1", "C"])
    assert exc_info2.value.status_code == 400
    assert "single letters" in exc_info2.value.detail.lower()


def test_parse_and_validate_enigma_rings_helper():
    assert parse_and_validate_enigma_rings(["A", "B", "Z"]) == [1, 2, 26]
    assert parse_and_validate_enigma_rings(["1", "2", "26"]) == [1, 2, 26]
    assert parse_and_validate_enigma_rings([1, 2, 26]) == [1, 2, 26]

    with pytest.raises(HTTPException) as exc_info1:
        parse_and_validate_enigma_rings(["1", "2"])
    assert exc_info1.value.status_code == 400
    assert "3 ring settings" in exc_info1.value.detail.lower()

    with pytest.raises(HTTPException) as exc_info2:
        parse_and_validate_enigma_rings(["0", "1", "2"])
    assert exc_info2.value.status_code == 400
    assert "invalid ring setting" in exc_info2.value.detail.lower()

    with pytest.raises(HTTPException) as exc_info3:
        parse_and_validate_enigma_rings([27, 1, 2])
    assert exc_info3.value.status_code == 400
    assert "invalid ring setting" in exc_info3.value.detail.lower()

    with pytest.raises(HTTPException) as exc_info4:
        parse_and_validate_enigma_rings(["AB", "C", "D"])
    assert exc_info4.value.status_code == 400
    assert "invalid ring setting" in exc_info4.value.detail.lower()


def test_validate_enigma_plugboard_helper():
    validate_enigma_plugboard(["AB", "CD"])
    with pytest.raises(HTTPException) as exc_info1:
        validate_enigma_plugboard(["A1"])
    assert exc_info1.value.status_code == 400
    assert "format" in exc_info1.value.detail.lower()

    with pytest.raises(HTTPException) as exc_info2:
        validate_enigma_plugboard(["AB", "BC"])
    assert exc_info2.value.status_code == 400
    assert "duplicate" in exc_info2.value.detail.lower()


def test_get_enigma_reflector_wiring_helper():
    assert get_enigma_reflector_wiring(None) == "YRUHQSLDPXNGOKMIEBFZCWVJAT"
    assert get_enigma_reflector_wiring("a") == "EJMZALYXVBWFCRQUONTSPIKHGD"
    with pytest.raises(HTTPException) as exc_info:
        get_enigma_reflector_wiring("INVALID")
    assert exc_info.value.status_code == 400
    assert "invalid reflector" in exc_info.value.detail.lower()


# ==========================================
# MODERN CIPHER TESTS
# ==========================================

def test_parse_aes_key_lengths():
    # 16-byte text key should remain exactly 16 bytes (no key repetition)
    key_16 = parse_aes_key("123456789012345G", "text")
    assert len(key_16) == 16
    assert key_16 == b"123456789012345G"

    # 32-byte text key should remain exactly 32 bytes
    key_32 = parse_aes_key("1234567890123456123456789012345Z", "text")
    assert len(key_32) == 32
    assert key_32 == b"1234567890123456123456789012345Z"

    # 64-hex character key should parse to 32 bytes
    hex_key_32 = parse_aes_key("0123456789abcdef" * 4, "hex")
    assert len(hex_key_32) == 32

    # Invalid key length (e.g. 10 bytes) should raise HTTP 400
    with pytest.raises(Exception) as exc_info:
        parse_aes_key("short_key", "text")
    assert exc_info.value.status_code == 400

def test_aes_encrypt_decrypt_16_byte_key():
    # Test AES-128 (16-byte key)
    payload = {
        "plaintext": "Secret Message",
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "text"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "ciphertext" in data
    assert "nonce" in data

    # Decrypt
    decrypt_payload = {
        "ciphertext": data["ciphertext"],
        "key": "1234567890123456",
        "nonce": data["nonce"],
        "key_format": "text"
    }
    dec_response = client.post("/api/aes/decrypt", json=decrypt_payload)
    assert dec_response.status_code == 200
    assert dec_response.json() == {"plaintext": "Secret Message"}

def test_aes_encrypt_decrypt_32_byte_key():
    # Test AES-256 (32-byte key)
    payload = {
        "plaintext": "Secret Message",
        "key": "12345678901234561234567890123456",
        "key_format": "text",
        "plaintext_format": "text"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 200
    data = response.json()

    # Decrypt
    decrypt_payload = {
        "ciphertext": data["ciphertext"],
        "key": "12345678901234561234567890123456",
        "nonce": data["nonce"],
        "key_format": "text"
    }
    dec_response = client.post("/api/aes/decrypt", json=decrypt_payload)
    assert dec_response.status_code == 200
    assert dec_response.json() == {"plaintext": "Secret Message"}

def test_aes_encrypt_hex_plaintext():
    # "Secret" in hex is "536563726574"
    payload = {
        "plaintext": "536563726574",
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "hex"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 200
    data = response.json()

    # Decrypt
    decrypt_payload = {
        "ciphertext": data["ciphertext"],
        "key": "1234567890123456",
        "nonce": data["nonce"],
        "key_format": "text"
    }
    dec_response = client.post("/api/aes/decrypt", json=decrypt_payload)
    assert dec_response.status_code == 200
    assert dec_response.json() == {"plaintext": "Secret"}

def test_aes_invalid_key_size():
    payload = {
        "plaintext": "Secret Message",
        "key": "12345",
        "key_format": "text",
        "plaintext_format": "text"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert "key must be 16 or 32 bytes" in response.json()["detail"].lower()


# ==========================================
# VALIDATION EXCEPTION HANDLER TESTS
# ==========================================

@pytest.mark.anyio
async def test_validation_exception_handler_string_too_long_type():
    req = Request({"type": "http"})
    exc = RequestValidationError([{"type": "string_too_long", "msg": "String is too long"}])
    response = await validation_exception_handler(req, exc)
    assert response.status_code == 400
    assert response.body == b'{"detail":"Input string length exceeds limit of 500 characters."}'


@pytest.mark.anyio
async def test_validation_exception_handler_value_error_any_str_max_length():
    req = Request({"type": "http"})
    exc = RequestValidationError([{"type": "value_error.any_str.max_length", "msg": "Max length exceeded"}])
    response = await validation_exception_handler(req, exc)
    assert response.status_code == 400
    assert response.body == b'{"detail":"Input string length exceeds limit of 500 characters."}'


@pytest.mark.anyio
async def test_validation_exception_handler_msg_contains_500():
    req = Request({"type": "http"})
    exc = RequestValidationError([{"type": "value_error", "msg": "Value length exceeds 500 characters"}])
    response = await validation_exception_handler(req, exc)
    assert response.status_code == 400
    assert response.body == b'{"detail":"Input string length exceeds limit of 500 characters."}'


@pytest.mark.anyio
async def test_validation_exception_handler_generic_validation_error():
    req = Request({"type": "http"})
    errors = [{"type": "missing", "loc": ["body", "plaintext"], "msg": "Field required"}]
    exc = RequestValidationError(errors)
    response = await validation_exception_handler(req, exc)
    assert response.status_code == 400
    import json
    data = json.loads(response.body.decode("utf-8"))
    assert data["detail"] == errors

@pytest.mark.anyio
async def test_validation_exception_handler_msg_none():
    req = Request({"type": "http"})
    errors = [{"type": "custom_type", "msg": None}]
    exc = RequestValidationError(errors)
    response = await validation_exception_handler(req, exc)
    assert response.status_code == 400
    import json
    data = json.loads(response.body.decode("utf-8"))
    assert data["detail"] == errors


@pytest.mark.anyio
async def test_validation_exception_handler_multiple_errors_second_too_long():
    req = Request({"type": "http"})
    errors = [
        {"type": "missing", "loc": ["body", "shift"], "msg": "Field required"},
        {"type": "string_too_long", "loc": ["body", "plaintext"], "msg": "String exceeds limit"},
    ]
    exc = RequestValidationError(errors)
    response = await validation_exception_handler(req, exc)
    assert response.status_code == 400
    assert response.body == b'{"detail":"Input string length exceeds limit of 500 characters."}'


@pytest.mark.anyio
async def test_validation_exception_handler_missing_or_none_error_keys():
    req = Request({"type": "http"})
    errors = [
        {"type": None, "msg": None},
        {"loc": ["body", "text"]}
    ]
    exc = RequestValidationError(errors)
    response = await validation_exception_handler(req, exc)
    assert response.status_code == 400
    import json
    data = json.loads(response.body.decode("utf-8"))
    assert data["detail"] == errors


def test_validation_exception_handler_integration_string_too_long():
    response = client.post("/api/caesar/encrypt", json={"plaintext": "a" * 501, "shift": 3})
    assert response.status_code == 400
    assert response.json() == {"detail": "Input string length exceeds limit of 500 characters."}


def test_validation_exception_handler_integration_invalid_type_error():
    response = client.post("/api/caesar/encrypt", json={"plaintext": "HELLO", "shift": "not_an_int"})
    assert response.status_code == 400
    data = response.json()
    assert isinstance(data["detail"], list)
    assert len(data["detail"]) > 0
    assert any("int" in err.get("type", "") for err in data["detail"])


def test_validation_exception_handler_integration_generic_error():
    # Send request missing required fields
    response = client.post("/api/caesar/encrypt", json={})
    assert response.status_code == 400
    data = response.json()
    assert isinstance(data["detail"], list)
    assert len(data["detail"]) > 0
    assert any(err.get("type") == "missing" for err in data["detail"])

def test_aes_invalid_hex_key():
    payload = {
        "plaintext": "Secret Message",
        "key": "GHIJKL",
        "key_format": "hex",
        "plaintext_format": "text"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert "invalid hex" in response.json()["detail"].lower()

def test_aes_invalid_key_format():
    payload = {
        "plaintext": "Secret Message",
        "key": "1234567890123456",
        "key_format": "binary",
        "plaintext_format": "text"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert "invalid key format" in response.json()["detail"].lower()

def test_aes_invalid_plaintext_format():
    payload = {
        "plaintext": "Secret Message",
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "invalid"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert "invalid plaintext format" in response.json()["detail"].lower()

def test_aes_encrypt_invalid_hex_plaintext(caplog):
    payload = {
        "plaintext": "InvalidHex!",
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "hex"
    }
    with caplog.at_level("WARNING"):
        response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert "invalid hex plaintext" in response.json()["detail"].lower()
    assert "Invalid hex plaintext in AES encrypt" in caplog.text

def test_aes_encrypt_invalid_utf8_hex_plaintext(caplog):
    payload = {
        "plaintext": "FF",
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "hex"
    }
    with caplog.at_level("WARNING"):
        response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert "invalid hex plaintext" in response.json()["detail"].lower()
    assert "Invalid hex plaintext in AES encrypt" in caplog.text

def test_aes_decrypt_invalid_hex_ciphertext():
    payload = {
        "ciphertext": "InvalidHexFormat!",
        "key": "1234567890123456",
        "nonce": "123456789012345678901234",
        "key_format": "text"
    }
    response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert "hex" in response.json()["detail"].lower()

def test_rsa_keygen_success():
    payload = {
        "p": 61,
        "q": 53,
        "e": 17
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["n"] == 61 * 53
    assert data["phi"] == 60 * 52
    assert "public_key" in data
    assert "private_key" in data

def test_rsa_keygen_non_prime():
    payload = {
        "p": 4,
        "q": 53,
        "e": 17
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400
    assert "prime" in response.json()["detail"].lower()

def test_rsa_keygen_exponent_too_small():
    payload = {
        "p": 61,
        "q": 53,
        "e": 2
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400

def test_rsa_keygen_modulus_too_small():
    payload = {
        "p": 3,
        "q": 5,
        "e": 3
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400
    assert "at least 256" in response.json()["detail"].lower()

def test_rsa_keygen_too_small():
    payload = {
        "p": 2,
        "q": 3,
        "e": 65537
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400
    assert "greater than 2" in response.json()["detail"].lower()

def test_rsa_keygen_equal_primes():
    payload = {
        "p": 61,
        "q": 61,
        "e": 17
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400
    assert "distinct" in response.json()["detail"].lower()

def test_rsa_decrypt_large_key_pem():
    from methods.modern.keypair import generate_keypair
    from methods.modern.rsa import encrypt
    pub_pem, priv_pem = generate_keypair(key_size=1024)
    assert len(priv_pem) > 500
    ciphertext = encrypt("42", pub_pem)

    response = client.post("/api/rsa/decrypt", json={
        "ciphertext": ciphertext.hex(),
        "private_key": priv_pem.decode('utf-8')
    })
    assert response.status_code == 200
    assert response.json() == {"plaintext": "42"}

def test_rsa_keygen_non_coprime():
    # phi(61, 53) = 3120. e=13 is not coprime to 3120 (13 * 240 = 3120)
    payload = {
        "p": 61,
        "q": 53,
        "e": 13
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400
    assert "coprime" in response.json()["detail"].lower()

@patch("api.routers.modern.pow", side_effect=ValueError("Modular inverse failure"))
def test_rsa_keygen_modular_inverse_error(mock_pow):
    payload = {
        "p": 61,
        "q": 53,
        "e": 17
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400
    assert "modular inverse" in response.json()["detail"].lower()

def test_rsa_encrypt_decrypt_success():
    # Generate keys
    keygen_resp = client.post("/api/rsa/keygen", json={"p": 61, "q": 53, "e": 17})
    assert keygen_resp.status_code == 200
    keys = keygen_resp.json()

    # Encrypt
    enc_payload = {
        "plaintext": "42",
        "public_key": keys["public_key"]
    }
    enc_resp = client.post("/api/rsa/encrypt", json=enc_payload)
    assert enc_resp.status_code == 200
    enc_data = enc_resp.json()
    assert "ciphertext" in enc_data

    # Decrypt
    dec_payload = {
        "ciphertext": enc_data["ciphertext"],
        "private_key": keys["private_key"]
    }
    dec_resp = client.post("/api/rsa/decrypt", json=dec_payload)
    assert dec_resp.status_code == 200
    assert dec_resp.json() == {"plaintext": "42"}

def test_sha256_empty_string():
    response = client.post("/api/sha256", json={"plaintext": ""})
    assert response.status_code == 200
    assert response.json() == {"hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}

def test_sha256_text():
    response = client.post("/api/sha256", json={"plaintext": "hello"})
    assert response.status_code == 200
    assert response.json() == {"hash": "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"}

def test_sha256_max_length():
    plaintext = "a" * 500
    response = client.post("/api/sha256", json={"plaintext": plaintext})
    assert response.status_code == 200
    data = response.json()
    assert "hash" in data
    assert len(data["hash"]) == 64

def test_sha256_exceeds_max_length():
    plaintext = "a" * 501
    response = client.post("/api/sha256", json={"plaintext": plaintext})
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()

def test_sha256_unicode_and_special_characters():
    plaintext = "Hello World 🌍🔒\n\t"
    response = client.post("/api/sha256", json={"plaintext": plaintext})
    assert response.status_code == 200
    data = response.json()
    assert "hash" in data
    assert len(data["hash"]) == 64

def test_rsa_encrypt_value_error(caplog):
    enc_payload = {
        "plaintext": "Secret Message",
        "public_key": "INVALID_PEM_HEADER"
    }
    with caplog.at_level("WARNING"):
        response = client.post("/api/rsa/encrypt", json=enc_payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid RSA public key or input parameters"
    assert "RSA encryption validation error" in caplog.text

def test_rsa_encrypt_exception(caplog):
    enc_payload = {
        "plaintext": "Secret Message",
        "public_key": "dummy_public_key"
    }
    with patch("methods.modern.rsa.encrypt", side_effect=Exception("Test mock exception")):
        with caplog.at_level("ERROR"):
            response = client.post("/api/rsa/encrypt", json=enc_payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Encryption failed"
    assert "RSA encryption error" in caplog.text

def test_rsa_decrypt_value_error(caplog):
    dec_payload = {
        "ciphertext": "INVALID_HEX_STRING",
        "private_key": "INVALID_PEM_HEADER"
    }
    with caplog.at_level("WARNING"):
        response = client.post("/api/rsa/decrypt", json=dec_payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid RSA private key or ciphertext parameters"
    assert "RSA decryption validation error" in caplog.text

def test_rsa_decrypt_exception(caplog):
    dec_payload = {
        "ciphertext": "00",
        "private_key": "dummy_private_key"
    }
    with patch("methods.modern.rsa.decrypt", side_effect=Exception("Test mock exception")):
        with caplog.at_level("ERROR"):
            response = client.post("/api/rsa/decrypt", json=dec_payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Decryption failed"
    assert "RSA decryption error" in caplog.text

def test_aes_encrypt_exception(caplog):
    payload = {
        "plaintext": "Secret Message",
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "text"
    }
    with patch("methods.modern.aes.encrypt", side_effect=Exception("Mocked AES encryption error")):
        with caplog.at_level("ERROR"):
            response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Encryption failed"
    assert "AES encryption error" in caplog.text

def test_parse_aes_key_hex_fallback():
    orig_bytes = bytes

    class MockBytes(bytes):
        @classmethod
        def fromhex(cls, string):
            if string == "0123456789abcdef0123456789abcdef":
                raise ValueError("Simulated hex decode error")
            return orig_bytes.fromhex(string)

    with patch("api.routers.modern.bytes", MockBytes):
        res = parse_aes_key("0123456789abcdef0123456789abcdef", "text")
        assert res == b"0123456789abcdef0123456789abcdef"

def test_aes_encrypt_underlying_cipher_failure(caplog):
    payload = {
        "plaintext": "Secret Message",
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "text"
    }
    with patch("methods.modern.aes.encrypt_block", side_effect=Exception("Underlying block cipher error")):
        with caplog.at_level("ERROR"):
            response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Encryption failed"
    assert "AES encryption error" in caplog.text

def test_aes_encrypt_input_length_exceeded():
    payload = {
        "plaintext": "a" * 501,
        "key": "1234567890123456",
        "key_format": "text",
        "plaintext_format": "text"
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()

def test_aes_decrypt_input_length_exceeded():
    payload = {
        "ciphertext": "a" * 501,
        "key": "1234567890123456",
        "nonce": "aabbccdd",
        "key_format": "text"
    }
    response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()

def test_aes_decrypt_exception(caplog):
    payload = {
        "ciphertext": "00112233",
        "key": "1234567890123456",
        "nonce": "aabbccdd",
        "key_format": "text"
    }
    with patch("methods.modern.aes.decrypt", side_effect=Exception("Mocked decryption error")):
        with caplog.at_level("ERROR"):
            response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Decryption failed"
    assert "AES decryption error" in caplog.text

def test_sha256_exception(caplog):
    payload = {"plaintext": "hello"}
    with patch("methods.modern.hash_functions.sha256", side_effect=Exception("Mocked SHA256 error")):
        with caplog.at_level("ERROR"):
            response = client.post("/api/sha256", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Hashing failed"
    assert "SHA256 error" in caplog.text

def test_aes_decrypt_invalid_hex_logging(caplog):
    payload = {
        "ciphertext": "InvalidHex!",
        "key": "1234567890123456",
        "nonce": "aabbccdd",
        "key_format": "text"
    }
    with caplog.at_level("WARNING"):
        response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert "Ciphertext and nonce must be valid hex strings" in response.json()["detail"]

def test_aes_decrypt_endpoint_odd_length_ciphertext_hex(caplog):
    payload = {
        "ciphertext": "abc",  # Odd length hex string
        "key": "1234567890123456",
        "nonce": "0102030405060708090a0b0c",
        "key_format": "text"
    }
    with caplog.at_level("WARNING"):
        response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert "Ciphertext and nonce must be valid hex strings" in response.json()["detail"]
    assert "Invalid hex ciphertext or nonce in AES decrypt" in caplog.text

def test_aes_decrypt_endpoint_odd_length_nonce_hex(caplog):
    payload = {
        "ciphertext": "aabbccdd",
        "key": "1234567890123456",
        "nonce": "123",  # Odd length hex string
        "key_format": "text"
    }
    with caplog.at_level("WARNING"):
        response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert "Ciphertext and nonce must be valid hex strings" in response.json()["detail"]
    assert "Invalid hex ciphertext or nonce in AES decrypt" in caplog.text
    assert "Invalid hex ciphertext or nonce in AES decrypt" in caplog.text

def test_aes_decrypt_endpoint_hex_key_format_16_bytes():
    hex_key = "0123456789abcdef0123456789abcdef"
    enc_payload = {
        "plaintext": "Decrypt Test Hex Key",
        "key": hex_key,
        "key_format": "hex",
        "plaintext_format": "text"
    }
    enc_resp = client.post("/api/aes/encrypt", json=enc_payload)
    assert enc_resp.status_code == 200
    enc_data = enc_resp.json()

    dec_payload = {
        "ciphertext": enc_data["ciphertext"],
        "key": hex_key,
        "nonce": enc_data["nonce"],
        "key_format": "hex"
    }
    dec_resp = client.post("/api/aes/decrypt", json=dec_payload)
    assert dec_resp.status_code == 200
    assert dec_resp.json() == {"plaintext": "Decrypt Test Hex Key"}

def test_aes_decrypt_endpoint_hex_key_format_32_bytes():
    hex_key = "0123456789abcdef" * 4
    enc_payload = {
        "plaintext": "AES-256 Hex Key Decrypt Test",
        "key": hex_key,
        "key_format": "hex",
        "plaintext_format": "text"
    }
    enc_resp = client.post("/api/aes/encrypt", json=enc_payload)
    assert enc_resp.status_code == 200
    enc_data = enc_resp.json()

    dec_payload = {
        "ciphertext": enc_data["ciphertext"],
        "key": hex_key,
        "nonce": enc_data["nonce"],
        "key_format": "hex"
    }
    dec_resp = client.post("/api/aes/decrypt", json=dec_payload)
    assert dec_resp.status_code == 200
    assert dec_resp.json() == {"plaintext": "AES-256 Hex Key Decrypt Test"}

@patch("methods.modern.aes.decrypt", return_value="Mocked Decrypted Plaintext")
def test_aes_decrypt_endpoint_mocked_aes_decrypt_call(mock_decrypt):
    ciphertext_hex = "aabbccdd"
    key_hex = "00112233445566778899aabbccddeeff"
    nonce_hex = "0102030405060708090a0b0c"

    payload = {
        "ciphertext": ciphertext_hex,
        "key": key_hex,
        "nonce": nonce_hex,
        "key_format": "hex"
    }
    response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 200
    assert response.json() == {"plaintext": "Mocked Decrypted Plaintext"}

    mock_decrypt.assert_called_once_with(
        bytes.fromhex(ciphertext_hex),
        bytes.fromhex(key_hex),
        bytes.fromhex(nonce_hex)
    )

def test_aes_decrypt_endpoint_invalid_nonce_hex():
    payload = {
        "ciphertext": "00112233",
        "key": "1234567890123456",
        "nonce": "InvalidNonceHex!",
        "key_format": "text"
    }
    response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert "Ciphertext and nonce must be valid hex strings" in response.json()["detail"]

def test_aes_decrypt_endpoint_invalid_key_hex():
    payload = {
        "ciphertext": "00112233",
        "key": "GHIJKL_NOT_HEX",
        "nonce": "0102030405060708090a0b0c",
        "key_format": "hex"
    }
    response = client.post("/api/aes/decrypt", json=payload)
    assert response.status_code == 400
    assert "Invalid hex key" in response.json()["detail"]

def test_aes_decrypt_endpoint_direct_function_call():
    from api.main import aes_decrypt_endpoint, AesDecryptInput

    ciphertext_hex = "aabbccdd"
    key_hex = "00" * 16
    nonce_hex = "00" * 12

    input_data = AesDecryptInput(
        ciphertext=ciphertext_hex,
        key=key_hex,
        nonce=nonce_hex,
        key_format="hex"
    )

    with patch("methods.modern.aes.decrypt", return_value="Direct Call Success") as mock_decrypt:
        result = aes_decrypt_endpoint(input_data)
        assert result == {"plaintext": "Direct Call Success"}
        mock_decrypt.assert_called_once_with(
            bytes.fromhex(ciphertext_hex),
            bytes.fromhex(key_hex),
            bytes.fromhex(nonce_hex)
        )



def test_caesar_encrypt_decrypt_success():
    enc = client.post("/api/caesar/encrypt", json={"plaintext": "HELLO", "shift": 3})
    assert enc.status_code == 200
    assert enc.json() == {"ciphertext": "KHOOR"}
    dec = client.post("/api/caesar/decrypt", json={"ciphertext": "KHOOR", "shift": 3})
    assert dec.status_code == 200
    assert dec.json() == {"plaintext": "HELLO"}

@patch("methods.classical.caesar.encrypt")
def test_caesar_encrypt_value_error(mock_encrypt):
    mock_encrypt.side_effect = ValueError("Invalid shift value")
    response = client.post("/api/caesar/encrypt", json={"plaintext": "HELLO", "shift": 3})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid shift value"

@patch("methods.classical.caesar.encrypt")
def test_caesar_encrypt_internal_error(mock_encrypt, caplog):
    mock_encrypt.side_effect = RuntimeError("Test internal encryption error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/caesar/encrypt", json={"plaintext": "HELLO", "shift": 3})
    assert response.status_code == 400
    assert response.json() == {"detail": "Encryption failed"}
    assert "Caesar encryption error" in caplog.text

@patch("methods.classical.caesar.decrypt")
def test_caesar_decrypt_value_error(mock_decrypt):
    mock_decrypt.side_effect = ValueError("Invalid shift value")
    response = client.post("/api/caesar/decrypt", json={"ciphertext": "KHOOR", "shift": 3})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid shift value"

@patch("methods.classical.caesar.decrypt")
def test_caesar_decrypt_internal_error(mock_decrypt, caplog):
    mock_decrypt.side_effect = RuntimeError("Test internal decryption error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/caesar/decrypt", json={"ciphertext": "KHOOR", "shift": 3})
    assert response.status_code == 400
    assert response.json() == {"detail": "Decryption failed"}
    assert "Caesar decryption error" in caplog.text

@pytest.mark.parametrize("endpoint,payload_key", [
    ("/api/caesar/encrypt", "plaintext"),
    ("/api/caesar/decrypt", "ciphertext"),
])
def test_caesar_input_too_long(endpoint, payload_key):
    long_text = "a" * 501
    response = client.post(endpoint, json={payload_key: long_text, "shift": 3})
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()

@pytest.mark.parametrize("endpoint", [
    "/api/caesar/encrypt",
    "/api/caesar/decrypt",
])
@pytest.mark.parametrize("invalid_shift", [100001, -100001, "invalid"])
def test_caesar_invalid_shift_bounds_or_type(endpoint, invalid_shift):
    payload = {"plaintext": "HELLO", "ciphertext": "KHOOR", "shift": invalid_shift}
    response = client.post(endpoint, json=payload)
    assert response.status_code == 400

@patch("methods.classical.vigenere.encrypt")
def test_vigenere_encrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Vigenere input")
    response = client.post("/api/vigenere/encrypt", json={"plaintext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Vigenere input"

@patch("methods.classical.vigenere.encrypt")
def test_vigenere_encrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Vigenere internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/vigenere/encrypt", json={"plaintext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json() == {"detail": "Encryption failed"}
    assert "Vigenere encryption error" in caplog.text

def test_vigenere_decrypt_empty_key():
    response = client.post("/api/vigenere/decrypt", json={"ciphertext": "HELLO", "key": ""})
    assert response.status_code == 400
    assert "cannot be empty" in response.json()["detail"].lower()

@patch("methods.classical.vigenere.decrypt")
def test_vigenere_decrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Vigenere input")
    response = client.post("/api/vigenere/decrypt", json={"ciphertext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Vigenere input"

@patch("methods.classical.vigenere.decrypt")
def test_vigenere_decrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Vigenere internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/vigenere/decrypt", json={"ciphertext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json() == {"detail": "Decryption failed"}
    assert "Vigenere decryption error" in caplog.text

@patch("methods.classical.playfair.encrypt")
def test_playfair_encrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Playfair input")
    response = client.post("/api/playfair/encrypt", json={"plaintext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Playfair input"

@patch("methods.classical.playfair.encrypt")
def test_playfair_encrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Playfair internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/playfair/encrypt", json={"plaintext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json() == {"detail": "Encryption failed"}
    assert "Playfair encryption error" in caplog.text

def test_playfair_decrypt_empty_key():
    response = client.post("/api/playfair/decrypt", json={"ciphertext": "HELLO", "key": ""})
    assert response.status_code == 400
    assert "cannot be empty" in response.json()["detail"].lower()

@patch("methods.classical.playfair.decrypt")
def test_playfair_decrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Playfair input")
    response = client.post("/api/playfair/decrypt", json={"ciphertext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Playfair input"

@patch("methods.classical.playfair.decrypt")
def test_playfair_decrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Playfair internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/playfair/decrypt", json={"ciphertext": "HELLO", "key": "KEY"})
    assert response.status_code == 400
    assert response.json() == {"detail": "Decryption failed"}
    assert "Playfair decryption error" in caplog.text

@patch("methods.classical.affine.encrypt")
def test_affine_encrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Affine input")
    response = client.post("/api/affine/encrypt", json={"plaintext": "HELLO", "a_key": 5, "b_key": 8})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Affine input"

@patch("methods.classical.affine.decrypt")
def test_affine_decrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Affine input")
    response = client.post("/api/affine/decrypt", json={"ciphertext": "HELLO", "a_key": 5, "b_key": 8})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Affine input"

def test_scytale_decrypt_invalid_width():
    response = client.post("/api/scytale/decrypt", json={"ciphertext": "HELLO", "width": 1})
    assert response.status_code == 400
    assert "width" in response.json()["detail"].lower()

@patch("methods.historical.scytale.encrypt")
def test_scytale_encrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Scytale input")
    response = client.post("/api/scytale/encrypt", json={"plaintext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Scytale input"

@patch("methods.historical.scytale.encrypt")
def test_scytale_encrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Scytale internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/scytale/encrypt", json={"plaintext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json() == {"detail": "Encryption failed"}
    assert "Scytale encryption error" in caplog.text

@patch("methods.historical.scytale.decrypt")
def test_scytale_decrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Scytale input")
    response = client.post("/api/scytale/decrypt", json={"ciphertext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Scytale input"

@patch("methods.historical.scytale.decrypt")
def test_scytale_decrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Scytale internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/scytale/decrypt", json={"ciphertext": "HELLO", "width": 4})
    assert response.status_code == 400
    assert response.json() == {"detail": "Decryption failed"}
    assert "Scytale decryption error" in caplog.text

def test_polybius_encrypt_invalid_key():
    response = client.post("/api/polybius/encrypt", json={"plaintext": "HELLO", "key": "shortkey"})
    assert response.status_code == 400
    assert "25 unique letters" in response.json()["detail"].lower()

def test_polybius_decrypt_invalid_key():
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15", "key": "shortkey"})
    assert response.status_code == 400
    assert "25 unique letters" in response.json()["detail"].lower()

@patch("methods.historical.polybius.encrypt")
def test_polybius_encrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Polybius input")
    response = client.post("/api/polybius/encrypt", json={"plaintext": "HELLO"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Polybius input"

@patch("methods.historical.polybius.encrypt")
def test_polybius_encrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Polybius internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/polybius/encrypt", json={"plaintext": "HELLO"})
    assert response.status_code == 400
    assert response.json() == {"detail": "Encryption failed"}
    assert "Polybius encryption error" in caplog.text

@patch("methods.historical.polybius.decrypt")
def test_polybius_decrypt_value_error(mock_func):
    mock_func.side_effect = ValueError("Invalid Polybius input")
    response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid Polybius input"

@patch("methods.historical.polybius.decrypt")
def test_polybius_decrypt_internal_error(mock_func, caplog):
    mock_func.side_effect = RuntimeError("Polybius internal error")
    with caplog.at_level("ERROR"):
        response = client.post("/api/polybius/decrypt", json={"ciphertext": "23 15"})
    assert response.status_code == 400
    assert response.json() == {"detail": "Decryption failed"}
    assert "Polybius decryption error" in caplog.text

def test_vigenere_encrypt_decrypt_success():
    enc = client.post("/api/vigenere/encrypt", json={"plaintext": "ATTACKATDAWN", "key": "LEMON"})
    assert enc.status_code == 200
    assert "ciphertext" in enc.json()
    ciphertext = enc.json()["ciphertext"]
    dec = client.post("/api/vigenere/decrypt", json={"ciphertext": ciphertext, "key": "LEMON"})
    assert dec.status_code == 200
    assert dec.json() == {"plaintext": "ATTACKATDAWN"}

def test_vigenere_empty_key():
    resp = client.post("/api/vigenere/encrypt", json={"plaintext": "HELLO", "key": ""})
    assert resp.status_code == 400
    assert "cannot be empty" in resp.json()["detail"].lower()

def test_vigenere_decrypt_empty_key():
    resp = client.post("/api/vigenere/decrypt", json={"ciphertext": "HELLO", "key": ""})
    assert resp.status_code == 400
    assert "cannot be empty" in resp.json()["detail"].lower()

@patch("methods.classical.vigenere.encrypt", side_effect=ValueError("Vigenere val error"))
def test_vigenere_encrypt_value_error(mock_enc):
    resp = client.post("/api/vigenere/encrypt", json={"plaintext": "HELLO", "key": "LEMON"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Vigenere val error"

@patch("methods.classical.vigenere.encrypt", side_effect=Exception("Vigenere error"))
def test_vigenere_encrypt_exception(mock_enc, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post("/api/vigenere/encrypt", json={"plaintext": "HELLO", "key": "LEMON"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Encryption failed"
    assert "Vigenere encryption error" in caplog.text

@patch("methods.classical.vigenere.decrypt", side_effect=ValueError("Vigenere dec val error"))
def test_vigenere_decrypt_value_error(mock_dec):
    resp = client.post("/api/vigenere/decrypt", json={"ciphertext": "HELLO", "key": "LEMON"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Vigenere dec val error"

@patch("methods.classical.vigenere.decrypt", side_effect=Exception("Vigenere dec error"))
def test_vigenere_decrypt_exception(mock_dec, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post("/api/vigenere/decrypt", json={"ciphertext": "HELLO", "key": "LEMON"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Decryption failed"
    assert "Vigenere decryption error" in caplog.text

def test_playfair_encrypt_decrypt_success():
    enc = client.post("/api/playfair/encrypt", json={"plaintext": "INSTRUMENT", "key": "MONARCHY"})
    assert enc.status_code == 200
    assert "ciphertext" in enc.json()
    ciphertext = enc.json()["ciphertext"]
    dec = client.post("/api/playfair/decrypt", json={"ciphertext": ciphertext, "key": "MONARCHY"})
    assert dec.status_code == 200
    assert "plaintext" in dec.json()

def test_playfair_empty_key():
    resp = client.post("/api/playfair/encrypt", json={"plaintext": "HELLO", "key": ""})
    assert resp.status_code == 400
    assert "cannot be empty" in resp.json()["detail"].lower()

def test_playfair_decrypt_empty_key():
    resp = client.post("/api/playfair/decrypt", json={"ciphertext": "HELLO", "key": ""})
    assert resp.status_code == 400
    assert "cannot be empty" in resp.json()["detail"].lower()

@patch("methods.classical.playfair.encrypt", side_effect=ValueError("Playfair val error"))
def test_playfair_encrypt_value_error(mock_enc):
    resp = client.post("/api/playfair/encrypt", json={"plaintext": "HELLO", "key": "MONARCHY"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Playfair val error"

@patch("methods.classical.playfair.encrypt", side_effect=Exception("Playfair error"))
def test_playfair_encrypt_exception(mock_enc, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post("/api/playfair/encrypt", json={"plaintext": "HELLO", "key": "MONARCHY"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Encryption failed"
    assert "Playfair encryption error" in caplog.text

@patch("methods.classical.playfair.decrypt", side_effect=ValueError("Playfair dec val error"))
def test_playfair_decrypt_value_error(mock_dec):
    resp = client.post("/api/playfair/decrypt", json={"ciphertext": "HELLO", "key": "MONARCHY"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Playfair dec val error"

@patch("methods.classical.playfair.decrypt", side_effect=Exception("Playfair dec error"))
def test_playfair_decrypt_exception(mock_dec, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post("/api/playfair/decrypt", json={"ciphertext": "HELLO", "key": "MONARCHY"})
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Decryption failed"
    assert "Playfair decryption error" in caplog.text


# ==========================================
# LORENZ TESTS
# ==========================================

def test_lorenz_api_encrypt_decrypt_success():
    enc = client.post("/api/lorenz/encrypt", json={"plaintext": "HELLOLORENZ"})
    assert enc.status_code == 200
    ciphertext = enc.json()["ciphertext"]

    dec = client.post("/api/lorenz/decrypt", json={"ciphertext": ciphertext})
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == "HELLOLORENZ"


def test_lorenz_api_custom_positions():
    positions = [1] * 12
    enc = client.post("/api/lorenz/encrypt", json={"plaintext": "TOPSECRET", "positions": positions})
    assert enc.status_code == 200
    ciphertext = enc.json()["ciphertext"]

    dec = client.post("/api/lorenz/decrypt", json={"ciphertext": ciphertext, "positions": positions})
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == "TOPSECRET"


def test_lorenz_api_custom_pins_decrypt():
    # Valid custom pins for Chi (5 wheels of sizes 41,31,29,26,23), Motor (2 wheels: 37, 61), Psi (5 wheels: 43,47,51,53,59)
    chi_pins = [
        [1, 0] * 20 + [1],      # 41
        [1, 0] * 15 + [1],      # 31
        [1, 0] * 14 + [1],      # 29
        [1, 0] * 13,            # 26
        [1, 0] * 11 + [1],      # 23
    ]
    motor_pins = [
        [1, 0] * 30 + [1],      # 61
        [1, 0] * 18 + [1],      # 37
    ]
    psi_pins = [
        [1, 0] * 21 + [1],      # 43
        [1, 0] * 23 + [1],      # 47
        [1, 0] * 25 + [1],      # 51
        [1, 0] * 26 + [1],      # 53
        [1, 0] * 29 + [1],      # 59
    ]
    payload_enc = {
        "plaintext": "CUSTOMPINS",
        "chi_pins": chi_pins,
        "motor_pins": motor_pins,
        "psi_pins": psi_pins,
        "positions": [0] * 12
    }
    enc = client.post("/api/lorenz/encrypt", json=payload_enc)
    assert enc.status_code == 200
    ciphertext = enc.json()["ciphertext"]

    payload_dec = {
        "ciphertext": ciphertext,
        "chi_pins": chi_pins,
        "motor_pins": motor_pins,
        "psi_pins": psi_pins,
        "positions": [0] * 12
    }
    dec = client.post("/api/lorenz/decrypt", json=payload_dec)
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == "CUSTOMPINS"


def test_lorenz_api_invalid_positions():
    positions = [1, 2]  # Should be 12 items
    enc = client.post("/api/lorenz/encrypt", json={"plaintext": "TOPSECRET", "positions": positions})
    assert enc.status_code == 400
    assert "encryption failed" in enc.json()["detail"].lower()

    dec = client.post("/api/lorenz/decrypt", json={"ciphertext": "TOPSECRET", "positions": positions})
    assert dec.status_code == 400
    assert "decryption failed" in dec.json()["detail"].lower()


def test_lorenz_api_invalid_pins():
    # Chi pins requires 5 arrays
    chi_pins = [[1, 0] * 20]
    enc = client.post("/api/lorenz/encrypt", json={"plaintext": "TEST", "chi_pins": chi_pins})
    assert enc.status_code == 400
    assert "encryption failed" in enc.json()["detail"].lower()

    dec = client.post("/api/lorenz/decrypt", json={"ciphertext": "TEST", "chi_pins": chi_pins})
    assert dec.status_code == 400
    assert "decryption failed" in dec.json()["detail"].lower()


def test_lorenz_decrypt_value_error_handling():
    # Mock decrypt_text to raise ValueError to verify explicit "Decryption failed: ..." response detail
    with patch("methods.historical.lorenz.Lorenz.decrypt_text", side_effect=ValueError("Invalid wheel pin length")):
        resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "HELLOLORENZ"})
        assert resp.status_code == 400
        assert resp.json()["detail"] == "Decryption failed: Invalid wheel pin length"


def test_lorenz_decrypt_input_too_long():
    long_ciphertext = "a" * 501
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": long_ciphertext})
    assert resp.status_code == 400
    assert "exceeds" in resp.json()["detail"].lower()


def test_lorenz_api_runtime_error_exception(caplog):
    with patch("methods.historical.lorenz.Lorenz.encrypt_text", side_effect=RuntimeError("Test Lorenz RuntimeError")):
        with caplog.at_level("ERROR"):
            resp = client.post("/api/lorenz/encrypt", json={"plaintext": "HELLO"})
        assert resp.status_code == 400
        assert resp.json() == {"detail": "Encryption failed"}
        assert "Lorenz encryption error" in caplog.text


def test_enigma_api_runtime_error_exception(caplog):
    with patch("methods.historical.enigma.enigma.Enigma.encipher", side_effect=RuntimeError("Test Enigma RuntimeError")):
        with caplog.at_level("ERROR"):
            resp = client.post("/api/enigma/encipher", json={
                "plaintext": "HELLO",
                "rotors": ["I", "II", "III"],
                "positions": ["A", "A", "A"],
                "rings": ["A", "A", "A"],
                "plugboard": []
            })
        assert resp.status_code == 400
        assert resp.json() == {"detail": "Encryption failed"}
        assert "Enigma encryption error" in caplog.text

def test_enigma_api_value_error_exception():
    with patch("api.routers.historical.build_enigma_machine", side_effect=ValueError("Enigma value error")):
        resp = client.post("/api/enigma/encipher", json={
            "plaintext": "HELLO",
            "rotors": ["I", "II", "III"],
            "positions": ["A", "A", "A"],
            "rings": ["A", "A", "A"],
            "plugboard": []
        })
        assert resp.status_code == 400
        assert resp.json()["detail"] == "Enigma value error"

def test_enigma_invalid_reflector():
    resp = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "reflector": "INVALID_R",
        "plugboard": []
    })
    assert resp.status_code == 400
    assert "invalid reflector" in resp.json()["detail"].lower()

@pytest.mark.parametrize("rings", [
    [0, 1, 1],
    [1, 27, 1],
    ["0", "1", "1"],
    ["27", "1", "1"],
    ["AA", "A", "A"],
    [1.5, 1, 1],
    ["1", "2"],
])
def test_enigma_invalid_ring_settings(rings):
    resp = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": rings,
        "plugboard": []
    })
    assert resp.status_code == 400

@pytest.mark.parametrize("positions", [
    ["A", "A"],
    ["AA", "A", "A"],
    ["1", "A", "A"],
])
def test_enigma_invalid_positions(positions):
    resp = client.post("/api/enigma/encipher", json={
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": positions,
        "rings": ["A", "A", "A"],
        "plugboard": []
    })
    assert resp.status_code == 400

def test_lorenz_api_decrypt_runtime_error_exception(caplog):
    with patch("methods.historical.lorenz.Lorenz.decrypt_text", side_effect=RuntimeError("Test Lorenz Decrypt RuntimeError")):
        with caplog.at_level("ERROR"):
            resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "HELLO"})
        assert resp.status_code == 400
        assert resp.json() == {"detail": "Decryption failed"}
        assert "Lorenz decryption error" in caplog.text

def test_lorenz_decrypt_standalone_known_ciphertext():
    # 'LURENC' decrypts to 'LORENZ' with default positions and pins
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "LURENC"})
    assert resp.status_code == 200
    assert resp.json() == {"plaintext": "LORENZ"}


def test_lorenz_decrypt_empty_ciphertext():
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": ""})
    assert resp.status_code == 200
    assert resp.json() == {"plaintext": ""}


def test_lorenz_decrypt_unmapped_characters_passthrough():
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "$%@!"})
    assert resp.status_code == 200
    assert resp.json() == {"plaintext": "$%@!"}


def test_lorenz_decrypt_partial_chi_pins_only():
    chi_pins = [
        [1, 0] * 20 + [1],      # 41
        [1, 0] * 15 + [1],      # 31
        [1, 0] * 14 + [1],      # 29
        [1, 0] * 13,            # 26
        [1, 0] * 11 + [1],      # 23
    ]
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "HELLOLORENZ", "chi_pins": chi_pins})
    assert resp.status_code == 200
    assert "plaintext" in resp.json()


def test_lorenz_decrypt_partial_motor_pins_only():
    motor_pins = [
        [1, 0] * 30 + [1],      # 61
        [1, 0] * 18 + [1],      # 37
    ]
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "HELLOLORENZ", "motor_pins": motor_pins})
    assert resp.status_code == 200
    assert "plaintext" in resp.json()


def test_lorenz_decrypt_partial_psi_pins_only():
    psi_pins = [
        [1, 0] * 21 + [1],      # 43
        [1, 0] * 23 + [1],      # 47
        [1, 0] * 25 + [1],      # 51
        [1, 0] * 26 + [1],      # 53
        [1, 0] * 29 + [1],      # 59
    ]
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "HELLOLORENZ", "psi_pins": psi_pins})
    assert resp.status_code == 200
    assert "plaintext" in resp.json()


def test_lorenz_decrypt_missing_required_ciphertext():
    resp = client.post("/api/lorenz/decrypt", json={})
    assert resp.status_code == 400


def test_lorenz_decrypt_invalid_pin_value_bounds():
    invalid_chi_pins = [[2] * 41, [0] * 31, [0] * 29, [0] * 26, [0] * 23]
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "HELLOLORENZ", "chi_pins": invalid_chi_pins})
    assert resp.status_code == 400


def test_lorenz_decrypt_invalid_pin_array_length():
    invalid_chi_pins = [
        [1, 0],
        [1, 0] * 15 + [1],
        [1, 0] * 14 + [1],
        [1, 0] * 13,
        [1, 0] * 11 + [1],
    ]
    resp = client.post("/api/lorenz/decrypt", json={"ciphertext": "HELLOLORENZ", "chi_pins": invalid_chi_pins})
    assert resp.status_code == 400
    assert "decryption failed" in resp.json()["detail"].lower()
    assert "requires exactly 41 pins" in resp.json()["detail"]


# ==========================================
# CORS ORIGIN VALIDATION TESTS
# ==========================================

@pytest.mark.parametrize("origin", [
    "http://localhost:3000",
    "http://localhost:3000/",
    "https://example.com",
    "https://sub.domain.example.com:8443",
    "http://127.0.0.1",
    "http://127.0.0.1:8080",
    "http://192.168.1.1",
    "http://[::1]",
    "https://[::1]:8080",
    "https://[2001:db8::1]",
    "https://[2001:db8::1]:443",
    "http://example.com:1",
    "http://example.com:65535",
    "  http://example.com  ",
    "http://localhost:1",
    "http://localhost:65535",
])
def test_is_valid_origin_valid_cases(origin):
    assert is_valid_origin(origin) is True

@pytest.mark.parametrize("origin", [
    "*",
    "http://*",
    "https://*.example.com",
    "ftp://example.com",
    "ws://example.com",
    "wss://example.com",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "mailto:user@example.com",
    "localhost:3000",
    "http://example.com/path",
    "http://example.com//",
    "http://example.com?query=1",
    "http://example.com#fragment",
    "http://example.com;matrix=1",
    "http://user:pass@example.com",
    "http://user@example.com",
    "http://",
    "https://",
    "http://example.com:0",
    "http://example.com:65536",
    "http://example.com:badport",
    "http://example.com:",
    "http://[not-an-ip]:8080",
    "http://localhost:0",
    "http://localhost:65536",
    "http://localhost:99999",
    "http://localhost:-1",
    "http://example com",
    "http://example\tcom",
    "http://example\ncom",
    "http://example\rcom",
    'http://example"com',
    "http://example'com",
    "http://example<com",
    "http://example>com",
    "http://[invalid-ipv6]:8080",
    "http://[2001:::1]:80",
    "http://[gggg::1]",
    "http://[:::1]",
    "",
    "   ",
    None,
    123,
    45.67,
    [],
    {},
    True,
    False,
])
def test_is_valid_origin_invalid_cases(origin):
    assert is_valid_origin(origin) is False

def test_is_valid_origin_port_boundaries():
    assert is_valid_origin("http://localhost:1") is True
    assert is_valid_origin("http://localhost:65535") is True
    assert is_valid_origin("http://localhost:0") is False
    assert is_valid_origin("http://localhost:65536") is False

def test_is_valid_origin_ipv6_validation():
    # Valid IPv6 literals
    assert is_valid_origin("http://[::1]") is True
    assert is_valid_origin("http://[::1]:8080") is True
    assert is_valid_origin("https://[2001:db8::1]:443") is True

    # Invalid IPv6 literals inside brackets
    assert is_valid_origin("http://[not-an-ip]:8080") is False
    assert is_valid_origin("http://[2001:::1]:80") is False
    assert is_valid_origin("http://[127.0.0.1.1]:80") is False

def test_is_valid_origin_ipaddress_value_error():
    with patch("ipaddress.ip_address", side_effect=ValueError("Invalid IP")):
        assert is_valid_origin("http://[::1]:8080") is False

def test_is_valid_origin_forbidden_characters():
    forbidden = [" ", "\t", "\r", "\n", "<", ">", '"', "'", ";", "@"]
    for char in forbidden:
        assert is_valid_origin(f"http://example{char}.com") is False

def test_is_valid_origin_non_string_inputs():
    for val in [None, 0, 123, 3.14, [], {}, set(), True, False]:
        assert is_valid_origin(val) is False

def test_is_valid_origin_exception_handling():
    with patch("api.main.urlparse", side_effect=ValueError("Parse failed")):
        assert is_valid_origin("https://example.com") is False

def test_is_valid_origin_unexpected_exception(caplog):
    with patch("api.main.urlparse", side_effect=RuntimeError("Unexpected urlparse error")):
        with caplog.at_level("WARNING"):
            assert is_valid_origin("http://localhost:3000") is False
    assert "Unexpected error validating origin" in caplog.text

def test_parse_allowed_origins():
    # Unset or empty env string falls back to default allowed origins
    assert parse_allowed_origins(None) == DEFAULT_ALLOWED_ORIGINS
    assert parse_allowed_origins("") == DEFAULT_ALLOWED_ORIGINS
    assert parse_allowed_origins("   ") == DEFAULT_ALLOWED_ORIGINS

    # Valid origins list
    env_input = "http://localhost:3000, https://app.example.com"
    assert parse_allowed_origins(env_input) == ["http://localhost:3000", "https://app.example.com"]

    # Trailing slashes stripped and deduplicated
    env_input = "http://localhost:3000/, http://localhost:3000"
    assert parse_allowed_origins(env_input) == ["http://localhost:3000"]

    # Filtering out wildcards, invalid schemes, and paths
    env_input = "*, http://*, https://valid.org, ftp://bad.com, https://domain.com/path"
    assert parse_allowed_origins(env_input) == ["https://valid.org"]

    # All invalid inputs fall back to default allowed origins
    assert parse_allowed_origins("*, http://*, ftp://bad.org") == DEFAULT_ALLOWED_ORIGINS


# ==========================================
# INPUT BOUNDS & DOS MITIGATION TESTS
# ==========================================

def test_rsa_keygen_excessive_prime_bound():
    payload = {
        "p": 2**2048 + 1,
        "q": 53,
        "e": 17
    }
    response = client.post("/api/rsa/keygen", json=payload)
    assert response.status_code == 400

def test_enigma_encipher_oversized_plugboard():
    payload = {
        "plaintext": "HELLO",
        "rotors": ["I", "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": ["AB"] * 15
    }
    response = client.post("/api/enigma/encipher", json=payload)
    assert response.status_code == 400

def test_lorenz_encrypt_oversized_positions():
    payload = {
        "plaintext": "HELLO",
        "positions": [1] * 15
    }
    response = client.post("/api/lorenz/encrypt", json=payload)
    assert response.status_code == 400

def test_lorenz_decrypt_oversized_positions():
    payload = {
        "ciphertext": "HELLO",
        "positions": [1] * 15
    }
    response = client.post("/api/lorenz/decrypt", json=payload)
    assert response.status_code == 400

def test_scytale_encrypt_excessive_width():
    payload = {
        "plaintext": "HELLO",
        "width": 10001
    }
    response = client.post("/api/scytale/encrypt", json=payload)
    assert response.status_code == 400

def test_enigma_encipher_oversized_element_string():
    payload = {
        "plaintext": "HELLO",
        "rotors": ["I" * 20, "II", "III"],
        "positions": ["A", "A", "A"],
        "rings": ["A", "A", "A"],
        "plugboard": []
    }
    response = client.post("/api/enigma/encipher", json=payload)
    assert response.status_code == 400

def test_lorenz_encrypt_oversized_nested_pins():
    payload = {
        "plaintext": "HELLO",
        "chi_pins": [[1] * 100]
    }
    response = client.post("/api/lorenz/encrypt", json=payload)
    assert response.status_code == 400

def test_lorenz_decrypt_oversized_nested_pins():
    payload = {
        "ciphertext": "HELLO",
        "chi_pins": [[1] * 100]
    }
    response = client.post("/api/lorenz/decrypt", json=payload)
    assert response.status_code == 400

def test_lorenz_encrypt_out_of_bounds_position():
    payload = {
        "plaintext": "HELLO",
        "positions": [100000] * 12
    }
    response = client.post("/api/lorenz/encrypt", json=payload)
    assert response.status_code == 400

def test_lorenz_decrypt_out_of_bounds_position():
    payload = {
        "ciphertext": "HELLO",
        "positions": [100000] * 12
    }
    response = client.post("/api/lorenz/decrypt", json=payload)
    assert response.status_code == 400

def test_aes_encrypt_oversized_format():
    payload = {
        "plaintext": "HELLO",
        "key": "1234567890123456",
        "key_format": "text" * 10
    }
    response = client.post("/api/aes/encrypt", json=payload)
    assert response.status_code == 400

# ==========================================
# SHA-256 ENDPOINT TESTS
# ==========================================

@pytest.mark.parametrize("plaintext, expected_hash", [
    ("hello", "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"),
    ("abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"),
    ("", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"),
])
def test_sha256_hash_endpoint_known_input(plaintext, expected_hash):
    response = client.post("/api/hash/sha256", json={"plaintext": plaintext})
    assert response.status_code == 200
    assert response.json() == {"hash": expected_hash}


def test_sha256_hash_endpoint_max_length():
    plaintext = "a" * 500
    response = client.post("/api/hash/sha256", json={"plaintext": plaintext})
    assert response.status_code == 200
    data = response.json()
    assert "hash" in data
    assert len(data["hash"]) == 64


def test_sha256_hash_endpoint_exceeds_max_length():
    plaintext = "a" * 501
    response = client.post("/api/hash/sha256", json={"plaintext": plaintext})
    assert response.status_code == 400
    assert "exceeds" in response.json()["detail"].lower()


def test_sha256_hash_endpoint_exception(caplog):
    payload = {"plaintext": "test message"}
    with patch("methods.modern.hash_functions.sha256", side_effect=Exception("Mocked SHA256 error")):
        with caplog.at_level("ERROR"):
            response = client.post("/api/hash/sha256", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Hashing failed"
    assert "SHA256 error" in caplog.text


def test_sha256_endpoint_direct():
    result = sha256_endpoint(Sha256Input(plaintext="hello"))
    assert "hash" in result
    assert result["hash"] == "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"


# ==========================================
# SUBSTITUTION ENDPOINT TESTS
# ==========================================

SUBSTITUTION_KEY_STR = "qwertyuiopasdfghjklzxcvbnm"
SUBSTITUTION_KEY_DICT = dict(zip("abcdefghijklmnopqrstuvwxyz", SUBSTITUTION_KEY_STR))


def test_substitution_encrypt_decrypt_string_key():
    enc = client.post(
        "/api/substitution/encrypt",
        json={"plaintext": "Hello, World! 123", "key": SUBSTITUTION_KEY_STR},
    )
    assert enc.status_code == 200
    ciphertext = enc.json()["ciphertext"]
    assert ciphertext == "Itssg, Vgksr! 123"

    dec = client.post(
        "/api/substitution/decrypt",
        json={"ciphertext": ciphertext, "key": SUBSTITUTION_KEY_STR},
    )
    assert dec.status_code == 200
    assert dec.json() == {"plaintext": "Hello, World! 123"}


def test_substitution_encrypt_decrypt_dict_key():
    enc = client.post(
        "/api/substitution/encrypt",
        json={"plaintext": "Attack at Dawn", "key": SUBSTITUTION_KEY_DICT},
    )
    assert enc.status_code == 200
    ciphertext = enc.json()["ciphertext"]

    dec = client.post(
        "/api/substitution/decrypt",
        json={"ciphertext": ciphertext, "key": SUBSTITUTION_KEY_DICT},
    )
    assert dec.status_code == 200
    assert dec.json() == {"plaintext": "Attack at Dawn"}


@pytest.mark.parametrize("bad_key", [
    "short",
    "aaaaaaaaaaaaaaaaaaaaaaaaaa",
    "qwertyuiopasdfghjklzxcvbn1",
    "qwertyuiopasdfghjklzxcvbnmm",
    "",
])
def test_substitution_invalid_string_key(bad_key):
    resp = client.post(
        "/api/substitution/encrypt",
        json={"plaintext": "hello", "key": bad_key},
    )
    assert resp.status_code == 400


def test_substitution_invalid_dict_keys():
    # Missing letters
    resp1 = client.post(
        "/api/substitution/encrypt",
        json={"plaintext": "hello", "key": {"a": "b"}},
    )
    assert resp1.status_code == 400

    # Duplicate target values (non-bijective)
    dup_dict = dict(SUBSTITUTION_KEY_DICT)
    dup_dict["b"] = dup_dict["a"]
    resp2 = client.post(
        "/api/substitution/decrypt",
        json={"ciphertext": "hello", "key": dup_dict},
    )
    assert resp2.status_code == 400

    # Multi-character value
    bad_val_dict = dict(SUBSTITUTION_KEY_DICT)
    bad_val_dict["a"] = "qq"
    resp3 = client.post(
        "/api/substitution/encrypt",
        json={"plaintext": "hello", "key": bad_val_dict},
    )
    assert resp3.status_code == 400


def test_substitution_exceeds_max_length():
    resp = client.post(
        "/api/substitution/encrypt",
        json={"plaintext": "a" * 501, "key": SUBSTITUTION_KEY_STR},
    )
    assert resp.status_code == 400
    assert "exceeds" in resp.json()["detail"].lower()

    resp2 = client.post(
        "/api/substitution/decrypt",
        json={"ciphertext": "a" * 501, "key": SUBSTITUTION_KEY_STR},
    )
    assert resp2.status_code == 400
    assert "exceeds" in resp2.json()["detail"].lower()


@patch("methods.classical.substitution.encrypt", side_effect=RuntimeError("boom"))
def test_substitution_encrypt_exception(mock_enc, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post(
            "/api/substitution/encrypt",
            json={"plaintext": "hello", "key": SUBSTITUTION_KEY_STR},
        )
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Encryption failed"
    assert "Substitution encryption error" in caplog.text


@patch("methods.classical.substitution.decrypt", side_effect=RuntimeError("boom"))
def test_substitution_decrypt_exception(mock_dec, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post(
            "/api/substitution/decrypt",
            json={"ciphertext": "hello", "key": SUBSTITUTION_KEY_STR},
        )
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Decryption failed"
    assert "Substitution decryption error" in caplog.text


# ==========================================
# HASH DIGEST ENDPOINT TESTS
# ==========================================

@pytest.mark.parametrize("algorithm, plaintext, expected_hash", [
    ("sha256", "hello", "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"),
    ("sha3_256", "hello", "3338be694f50c5f338814986cdf0686453a888b84f424d792af4b9202398f392"),
    ("blake2s", "hello", "19213bacc58dee6dbde3ceb9a47cbb330b3d86f8cca8997eb00be456f140ca25"),
    ("md5", "hello", "5d41402abc4b2a76b9719d911017c592"),
    ("SHA256", "", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"),
])
def test_hash_digest_algorithms(algorithm, plaintext, expected_hash):
    resp = client.post(
        "/api/hash/digest",
        json={"plaintext": plaintext, "algorithm": algorithm},
    )
    assert resp.status_code == 200
    assert resp.json() == {"hash": expected_hash, "algorithm": algorithm.lower()}


def test_hash_digest_default_algorithm():
    resp = client.post("/api/hash/digest", json={"plaintext": "abc"})
    assert resp.status_code == 200
    assert resp.json() == {
        "hash": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
        "algorithm": "sha256",
    }


@pytest.mark.parametrize("bad_algo", ["sha1", "sha512", "blake2b", "crc32", ""])
def test_hash_digest_unsupported_algorithm(bad_algo):
    resp = client.post(
        "/api/hash/digest",
        json={"plaintext": "hello", "algorithm": bad_algo},
    )
    assert resp.status_code == 400
    assert "unsupported algorithm" in resp.json()["detail"].lower()


def test_hash_digest_exceeds_max_length():
    resp = client.post(
        "/api/hash/digest",
        json={"plaintext": "a" * 501, "algorithm": "sha256"},
    )
    assert resp.status_code == 400
    assert "exceeds" in resp.json()["detail"].lower()


@patch("methods.modern.hash_functions.compute_hash", side_effect=RuntimeError("boom"))
def test_hash_digest_exception(mock_compute, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post(
            "/api/hash/digest",
            json={"plaintext": "hello", "algorithm": "sha256"},
        )
    assert resp.status_code == 400
    assert resp.json()["detail"] == "Hashing failed"
    assert "Hash digest error" in caplog.text


# ==========================================
# HMAC ENDPOINT TESTS
# ==========================================

def test_hmac_sign_and_verify_roundtrip():
    sign_resp = client.post(
        "/api/hmac/sign",
        json={"message": "Museum Artifact #42", "key": "super-secret-key"},
    )
    assert sign_resp.status_code == 200
    sign_data = sign_resp.json()
    assert sign_data["algorithm"] == "sha256"
    assert len(sign_data["signature"]) == 64

    verify_resp = client.post(
        "/api/hmac/verify",
        json={
            "message": "Museum Artifact #42",
            "key": "super-secret-key",
            "signature": sign_data["signature"],
        },
    )
    assert verify_resp.status_code == 200
    assert verify_resp.json() == {"valid": True, "algorithm": "sha256"}

    # Case-insensitive signature verification
    verify_upper = client.post(
        "/api/hmac/verify",
        json={
            "message": "Museum Artifact #42",
            "key": "super-secret-key",
            "signature": sign_data["signature"].upper(),
        },
    )
    assert verify_upper.status_code == 200
    assert verify_upper.json() == {"valid": True, "algorithm": "sha256"}


def test_hmac_verify_failures():
    sign_resp = client.post(
        "/api/hmac/sign",
        json={"message": "original", "key": "secret"},
    )
    sig = sign_resp.json()["signature"]

    # Tampered message
    r1 = client.post(
        "/api/hmac/verify",
        json={"message": "tampered", "key": "secret", "signature": sig},
    )
    assert r1.status_code == 200
    assert r1.json()["valid"] is False

    # Wrong key
    r2 = client.post(
        "/api/hmac/verify",
        json={"message": "original", "key": "wrong", "signature": sig},
    )
    assert r2.status_code == 200
    assert r2.json()["valid"] is False

    # Invalid signature
    r3 = client.post(
        "/api/hmac/verify",
        json={"message": "original", "key": "secret", "signature": "00" * 32},
    )
    assert r3.status_code == 200
    assert r3.json()["valid"] is False


def test_hmac_validation_errors():
    # Empty key on sign & verify
    r1 = client.post("/api/hmac/sign", json={"message": "hi", "key": ""})
    assert r1.status_code == 400
    assert "empty" in r1.json()["detail"].lower()

    r2 = client.post(
        "/api/hmac/verify",
        json={"message": "hi", "key": "", "signature": "abcd"},
    )
    assert r2.status_code == 400
    assert "empty" in r2.json()["detail"].lower()

    # Unsupported algorithm
    r3 = client.post(
        "/api/hmac/sign",
        json={"message": "hi", "key": "secret", "algorithm": "md5"},
    )
    assert r3.status_code == 400

    r4 = client.post(
        "/api/hmac/verify",
        json={"message": "hi", "key": "secret", "signature": "abcd", "algorithm": "md5"},
    )
    assert r4.status_code == 400

    # Exceeds max length
    r5 = client.post(
        "/api/hmac/sign",
        json={"message": "a" * 501, "key": "secret"},
    )
    assert r5.status_code == 400
    assert "exceeds" in r5.json()["detail"].lower()


@patch("methods.modern.digital_signatures.create_hmac", side_effect=RuntimeError("boom"))
def test_hmac_sign_exception(mock_create, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post(
            "/api/hmac/sign",
            json={"message": "hello", "key": "secret"},
        )
    assert resp.status_code == 400
    assert resp.json()["detail"] == "HMAC signing failed"
    assert "HMAC sign error" in caplog.text


@patch("methods.modern.digital_signatures.verify_hmac", side_effect=RuntimeError("boom"))
def test_hmac_verify_exception(mock_verify, caplog):
    with caplog.at_level("ERROR"):
        resp = client.post(
            "/api/hmac/verify",
            json={"message": "hello", "key": "secret", "signature": "abcd"},
        )
    assert resp.status_code == 400
    assert resp.json()["detail"] == "HMAC verification failed"
    assert "HMAC verify error" in caplog.text


# ==========================================
# DIFFIE-HELLMAN ENDPOINT TESTS
# ==========================================

def test_diffie_hellman_exchange_textbook():
    # Classic textbook example: p=23, g=5, a=6, b=15 -> A=8, B=19, shared_secret=2
    resp = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": 23, "g": 5, "a": 6, "b": 15},
    )
    assert resp.status_code == 200
    assert resp.json() == {"A": 8, "B": 19, "shared_secret": 2}


def test_diffie_hellman_exchange_large_prime():
    p = 2147483647  # Mersenne prime 2^31 - 1
    g = 7
    a = 123456
    b = 654321
    resp = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": p, "g": g, "a": a, "b": b},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["A"] == pow(g, a, p)
    assert data["B"] == pow(g, b, p)
    assert data["shared_secret"] == pow(g, a * b, p)


@pytest.mark.parametrize("bad_p", [2, 4, 9, 15, 21, 100])
def test_diffie_hellman_non_prime_or_too_small_p(bad_p):
    resp = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": bad_p, "g": 2, "a": 1, "b": 1},
    )
    assert resp.status_code == 400


def test_diffie_hellman_bounds_validation():
    # g >= p
    r1 = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": 23, "g": 23, "a": 6, "b": 15},
    )
    assert r1.status_code == 400
    assert "strictly less than p" in r1.json()["detail"].lower()

    # g < 2
    r2 = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": 23, "g": 1, "a": 6, "b": 15},
    )
    assert r2.status_code == 400

    # a >= p
    r3 = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": 23, "g": 5, "a": 23, "b": 15},
    )
    assert r3.status_code == 400
    assert "strictly less than p" in r3.json()["detail"].lower()

    # b < 1
    r4 = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": 23, "g": 5, "a": 6, "b": 0},
    )
    assert r4.status_code == 400

    # p > 2**512 (DoS bound)
    r5 = client.post(
        "/api/diffie-hellman/exchange",
        json={"p": 2**512 + 1, "g": 5, "a": 6, "b": 15},
    )
    assert r5.status_code == 400


# ==========================================
# AES-256-CBC ENDPOINT TESTS
# ==========================================

def test_aes_cbc_encrypt_decrypt_roundtrip_hex_and_iv_reuse():
    key_hex = "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff"
    iv_hex = "0102030405060708090a0b0c0d0e0f10"
    plaintext = "AAAAAAAAAAAAAAAA" + "AAAAAAAAAAAAAAAA"

    r1 = client.post(
        "/api/aes/cbc/encrypt",
        json={"plaintext": plaintext, "key": key_hex, "key_format": "hex", "iv": iv_hex},
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["mode"] == "cbc"
    assert d1["iv_hex"] == iv_hex
    # 32 bytes plaintext + 16 bytes PKCS7 padding = 3 blocks
    assert len(d1["padded_blocks_hex"]) == 3
    assert d1["padded_blocks_hex"][2] == "10" * 16

    # Reusing same key + IV on same plaintext yields identical ciphertext (IV-reuse leak)
    r2 = client.post(
        "/api/aes/cbc/encrypt",
        json={"plaintext": plaintext, "key": key_hex, "key_format": "hex", "iv": iv_hex},
    )
    assert r2.status_code == 200
    assert r2.json()["ciphertext"] == d1["ciphertext"]

    # Decrypt roundtrip
    dec = client.post(
        "/api/aes/cbc/decrypt",
        json={"ciphertext": d1["ciphertext"], "key": key_hex, "key_format": "hex", "iv": iv_hex},
    )
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == plaintext
    assert dec.json()["mode"] == "cbc"
    assert dec.json()["iv_hex"] == iv_hex
    assert dec.json()["padded_blocks_hex"] == d1["padded_blocks_hex"]


def test_aes_cbc_passphrase_and_auto_iv():
    r1 = client.post(
        "/api/aes/cbc/encrypt",
        json={"plaintext": "Hello Museum!", "key": "museum-passphrase", "key_format": "passphrase"},
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert len(d1["iv_hex"]) == 32
    assert d1["mode"] == "cbc"

    dec = client.post(
        "/api/aes/cbc/decrypt",
        json={
            "ciphertext": d1["ciphertext"],
            "key": "museum-passphrase",
            "key_format": "passphrase",
            "iv": d1["iv_hex"],
        },
    )
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == "Hello Museum!"


def test_aes_cbc_validation_errors():
    # Wrong hex key length (16 bytes instead of 32 bytes for AES-256-CBC)
    r1 = client.post(
        "/api/aes/cbc/encrypt",
        json={"plaintext": "hi", "key": "00" * 16, "key_format": "hex"},
    )
    assert r1.status_code == 400

    # Invalid IV length
    r2 = client.post(
        "/api/aes/cbc/encrypt",
        json={"plaintext": "hi", "key": "secret", "iv": "0011"},
    )
    assert r2.status_code == 400

    # Bad ciphertext hex on decrypt
    r3 = client.post(
        "/api/aes/cbc/decrypt",
        json={"ciphertext": "zzzz", "key": "secret", "iv": "00" * 16},
    )
    assert r3.status_code == 400


# ==========================================
# RSA SIGN & VERIFY ENDPOINT TESTS
# ==========================================

def test_rsa_sign_and_verify_roundtrip():
    keygen = client.post("/api/rsa/keygen", json={"p": 61, "q": 53, "e": 17})
    assert keygen.status_code == 200
    keys = keygen.json()

    sign_resp = client.post(
        "/api/rsa/sign",
        json={"message": "Verify this exhibit", "private_key": keys["private_key"]},
    )
    assert sign_resp.status_code == 200
    sign_data = sign_resp.json()
    assert sign_data["algorithm"] == "rsa-sha256"
    assert len(sign_data["digest_hex"]) == 64
    assert len(sign_data["signature"]) > 0

    verify_ok = client.post(
        "/api/rsa/verify",
        json={
            "message": "Verify this exhibit",
            "signature": sign_data["signature"],
            "public_key": keys["public_key"],
        },
    )
    assert verify_ok.status_code == 200
    assert verify_ok.json()["valid"] is True
    assert verify_ok.json()["algorithm"] == "rsa-sha256"

    # Tampered message fails
    verify_bad = client.post(
        "/api/rsa/verify",
        json={
            "message": "Tampered exhibit",
            "signature": sign_data["signature"],
            "public_key": keys["public_key"],
        },
    )
    assert verify_bad.status_code == 200
    assert verify_bad.json()["valid"] is False


def test_rsa_sign_verify_invalid_pem():
    r1 = client.post("/api/rsa/sign", json={"message": "hi", "private_key": "bad pem"})
    assert r1.status_code == 400

    r2 = client.post(
        "/api/rsa/verify",
        json={"message": "hi", "signature": "abcd", "public_key": "bad pem"},
    )
    assert r2.status_code == 400


# ==========================================
# ZKP SCHNORR & ML-KEM ENDPOINT TESTS
# ==========================================

def test_zkp_schnorr_step_by_step_and_full():
    secret_x = 42
    setup = client.post("/api/zkp/prove-step", json={"step": "setup", "secret_x": secret_x})
    assert setup.status_code == 200
    y = setup.json()["y"]

    commit = client.post("/api/zkp/prove-step", json={"step": "commit", "r": 19, "y": y})
    assert commit.status_code == 200
    t = commit.json()["t"]

    respond = client.post(
        "/api/zkp/prove-step",
        json={"step": "respond", "r": 19, "c": 1, "secret_x": secret_x, "t": t, "y": y},
    )
    assert respond.status_code == 200
    s = respond.json()["s"]

    verify = client.post(
        "/api/zkp/prove-step",
        json={"step": "verify", "t": t, "c": 1, "s": s, "y": y},
    )
    assert verify.status_code == 200
    assert verify.json()["valid"] is True
    assert verify.json()["lhs"] == verify.json()["rhs"]

    # Tampered s fails verification
    verify_bad = client.post(
        "/api/zkp/prove-step",
        json={"step": "verify", "t": t, "c": 1, "s": (s + 1) % 233, "y": y},
    )
    assert verify_bad.status_code == 200
    assert verify_bad.json()["valid"] is False

    # Full one-shot
    full = client.post("/api/zkp/prove-step", json={"step": "full", "secret_x": 77, "c": 5})
    assert full.status_code == 200
    assert full.json()["valid"] is True


def test_zkp_schnorr_validation_errors():
    r1 = client.post("/api/zkp/prove-step", json={"step": "unknown"})
    assert r1.status_code == 400

    r2 = client.post("/api/zkp/prove-step", json={"step": "full", "p": 15, "q": 7, "g": 2})
    assert r2.status_code == 400


def test_mlkem_demo_endpoint():
    for bit in (0, 1):
        resp = client.post(
            "/api/mlkem/demo",
            json={"message_bit": bit, "noise_bound": 2, "n": 4, "q": 3329},
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["q"] == 3329
        assert data["n"] == 4
        assert data["match"] is True
        assert data["encapsulation"]["message_bit"] == bit
        assert data["decapsulation"]["recovered_bit"] == bit
        assert len(data["public_key"]["A"]) == 4
        assert len(data["public_key"]["t"]) == 4


def test_mlkem_demo_validation_errors():
    r1 = client.post("/api/mlkem/demo", json={"n": 1})
    assert r1.status_code == 400

    r2 = client.post("/api/mlkem/demo", json={"q": 100})
    assert r2.status_code == 400


# ==========================================
# CRYPTANALYSIS LAB ENDPOINT TESTS
# ==========================================

_SAMPLE_ENGLISH = (
    "Cryptography is the practice and study of techniques for secure communication "
    "in the presence of adversarial behavior. More generally, cryptography is about "
    "constructing and analyzing protocols that prevent third parties from reading private messages."
)


def test_cryptanalysis_caesar_endpoint():
    from methods.classical import caesar

    ct = caesar.encrypt(_SAMPLE_ENGLISH, 7)
    resp = client.post("/api/cryptanalysis/caesar", json={"ciphertext": ct})
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["candidates"]) == 25
    assert data["best"]["shift"] == 7
    assert data["best"]["plaintext"] == _SAMPLE_ENGLISH

    bad = client.post("/api/cryptanalysis/caesar", json={"ciphertext": "   "})
    assert bad.status_code == 400


def test_cryptanalysis_affine_endpoint():
    from methods.classical import affine

    ct = affine.encrypt(_SAMPLE_ENGLISH, 7, 11)
    r_bf = client.post(
        "/api/cryptanalysis/affine",
        json={"mode": "bruteforce", "ciphertext": ct, "limit": 10},
    )
    assert r_bf.status_code == 200
    bf_data = r_bf.json()
    assert bf_data["mode"] == "bruteforce"
    assert bf_data["total_keys"] == 312
    assert len(bf_data["candidates"]) == 10
    assert bf_data["best"]["a"] == 7
    assert bf_data["best"]["b"] == 11

    r_kp = client.post(
        "/api/cryptanalysis/affine",
        json={
            "mode": "known_plaintext",
            "plaintext_pair": "CR",
            "ciphertext_pair": ct[:2],
            "ciphertext": ct,
        },
    )
    assert r_kp.status_code == 200
    kp_data = r_kp.json()
    assert kp_data["a"] == 7
    assert kp_data["b"] == 11
    assert kp_data["unique"] is True

    bad = client.post("/api/cryptanalysis/affine", json={"mode": "invalid"})
    assert bad.status_code == 400


def test_cryptanalysis_vigenere_endpoint():
    from methods.classical import vigenere

    ct = vigenere.encrypt(_SAMPLE_ENGLISH, "SECRET")
    resp = client.post("/api/cryptanalysis/vigenere", json={"ciphertext": ct})
    assert resp.status_code == 200
    data = resp.json()
    assert data["key"] == "SECRET"
    assert data["key_length"] == 6
    assert data["plaintext"] == _SAMPLE_ENGLISH
    assert len(data["ioc_candidates"]) > 0
    assert "repeated_ngrams" in data["kasiski"]

    bad = client.post("/api/cryptanalysis/vigenere", json={"ciphertext": "123"})
    assert bad.status_code == 400


def test_cryptanalysis_enigma_bombe_endpoint():
    enc = client.post(
        "/api/enigma/encipher",
        json={
            "plaintext": "WETTERBERICHT",
            "rotors": ["I", "II", "III"],
            "positions": ["A", "C", "M"],
            "rings": ["1", "1", "1"],
            "plugboard": ["AB"],
            "reflector": "B",
        },
    )
    assert enc.status_code == 200
    ct = enc.json()["ciphertext"]

    resp = client.post(
        "/api/cryptanalysis/enigma-bombe",
        json={
            "ciphertext": ct,
            "crib": "WETTER",
            "rotors": ["I", "II", "III"],
            "reflector": "B",
            "plugboard": ["AB"],
            "rings": [1, 1, 1],
            "fixed_left_rotor": "A",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["positions_tested"] == 676
    assert any(m["position_str"] == "ACM" for m in data["matches"])

    bad = client.post(
        "/api/cryptanalysis/enigma-bombe",
        json={"ciphertext": "ABC", "crib": "WETTER"},
    )
    assert bad.status_code == 400


def test_cryptanalysis_lorenz_depth_endpoint():
    from methods.historical.lorenz.lorenz import Lorenz

    c1 = Lorenz().encrypt_text("ATTACK AT DAWN")
    c2 = Lorenz().encrypt_text("WEATHER REPORT")

    resp = client.post(
        "/api/cryptanalysis/lorenz-depth",
        json={"ciphertext1": c1, "ciphertext2": c2, "crib": "ATTACK"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["length"] == 14
    assert any(
        r["offset"] == 0 and r["recovered_fragment"] == "WEATHE"
        for r in data["crib_results"]
    )

    bad = client.post(
        "/api/cryptanalysis/lorenz-depth",
        json={"ciphertext1": "", "ciphertext2": c2},
    )
    assert bad.status_code == 400


def test_cryptanalysis_cbc_bitflip_endpoint():
    resp = client.post(
        "/api/cryptanalysis/cbc-bitflip",
        json={
            "plaintext": "user=alice;role=guest;pad=1",
            "target_from": "guest",
            "target_to": "admin",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["forged_successfully"] is True
    assert "admin" in data["decrypted_text"]
    assert data["decrypted_blocks"][0]["status"] == "corrupted"
    assert data["decrypted_blocks"][1]["status"] == "forged"

    bad = client.post(
        "/api/cryptanalysis/cbc-bitflip",
        json={"plaintext": "user=alice;role=guest", "target_from": "guest", "target_to": "longer"},
    )
    assert bad.status_code == 400


def test_cryptanalysis_rsa_factor_endpoint():
    resp = client.post(
        "/api/cryptanalysis/rsa-factor",
        json={"n": 10007 * 10037, "e": 65537, "method": "both"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["p"] == 10007
    assert data["q"] == 10037
    assert data["d"] is not None
    assert data["fermat"]["found"] is True
    assert data["pollard_rho"]["found"] is True

    bad = client.post(
        "/api/cryptanalysis/rsa-factor",
        json={"n": 15, "e": 65537, "method": "invalid"},
    )
    assert bad.status_code == 400


# ==========================================
# ECC (ECDH & ECDSA) ENDPOINT TESTS
# ==========================================


def test_ecc_keygen_and_ecdh_roundtrip():
    alice = client.post("/api/ecc/keygen", json={}).json()
    bob = client.post("/api/ecc/keygen", json={}).json()

    assert alice["curve"] == "secp256r1"
    assert len(alice["private_key"]) == 64
    assert len(alice["public_key"]["x"]) == 64
    assert len(alice["public_key"]["y"]) == 64

    # Deterministic derivation from private_key
    alice_derived = client.post("/api/ecc/keygen", json={"private_key": alice["private_key"]})
    assert alice_derived.status_code == 200
    assert alice_derived.json()["public_key"] == alice["public_key"]

    ab = client.post(
        "/api/ecc/ecdh",
        json={
            "private_key": alice["private_key"],
            "peer_public_x": bob["public_key"]["x"],
            "peer_public_y": bob["public_key"]["y"],
        },
    )
    ba = client.post(
        "/api/ecc/ecdh",
        json={
            "private_key": bob["private_key"],
            "peer_public_x": alice["public_key"]["x"],
            "peer_public_y": alice["public_key"]["y"],
        },
    )
    assert ab.status_code == 200
    assert ba.status_code == 200
    assert ab.json()["shared_point"] == ba.json()["shared_point"]
    assert ab.json()["shared_secret_hex"] == ba.json()["shared_secret_hex"]


def test_ecc_ecdsa_sign_and_verify_endpoints():
    kp = client.post("/api/ecc/keygen", json={}).json()
    msg = "Museum ECC P-256 Signature Check"

    sign_resp = client.post(
        "/api/ecc/sign",
        json={"message": msg, "private_key": kp["private_key"]},
    )
    assert sign_resp.status_code == 200
    sign_data = sign_resp.json()
    assert sign_data["algorithm"] == "ecdsa-p256-sha256"
    assert len(sign_data["digest_hex"]) == 64

    verify_resp = client.post(
        "/api/ecc/verify",
        json={
            "message": msg,
            "public_x": kp["public_key"]["x"],
            "public_y": kp["public_key"]["y"],
            "r": sign_data["signature"]["r"],
            "s": sign_data["signature"]["s"],
        },
    )
    assert verify_resp.status_code == 200
    assert verify_resp.json()["valid"] is True

    tampered_resp = client.post(
        "/api/ecc/verify",
        json={
            "message": msg + "!",
            "public_x": kp["public_key"]["x"],
            "public_y": kp["public_key"]["y"],
            "r": sign_data["signature"]["r"],
            "s": sign_data["signature"]["s"],
        },
    )
    assert tampered_resp.status_code == 200
    assert tampered_resp.json()["valid"] is False


def test_ecc_validation_errors():
    # Invalid hex
    assert client.post("/api/ecc/keygen", json={"private_key": "not-hex!"}).status_code == 400
    # Zero private key
    assert client.post("/api/ecc/keygen", json={"private_key": "0" * 64}).status_code == 400
    # Off-curve peer point
    assert (
        client.post(
            "/api/ecc/ecdh",
            json={"private_key": "01", "peer_public_x": "01", "peer_public_y": "02"},
        ).status_code
        == 400
    )
    # Pydantic max_length bound (app converts RequestValidationError to 400)
    assert client.post("/api/ecc/keygen", json={"private_key": "a" * 129}).status_code == 400


# ==========================================
# OTP & CHACHA20 STREAM CIPHER ENDPOINT TESTS
# ==========================================


def test_otp_encrypt_and_decrypt_endpoints():
    enc = client.post("/api/otp/encrypt", json={"plaintext": "One-Time Pad Secret"})
    assert enc.status_code == 200
    enc_data = enc.json()
    assert enc_data["plaintext_bytes"] == len(b"One-Time Pad Secret")

    dec = client.post(
        "/api/otp/decrypt",
        json={
            "ciphertext_hex": enc_data["ciphertext_hex"],
            "key": enc_data["key_hex"],
            "key_format": "hex",
        },
    )
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == "One-Time Pad Secret"

    # Key shorter than plaintext fails
    short_key = client.post(
        "/api/otp/encrypt",
        json={"plaintext": "hello world", "key": "abc", "key_format": "text"},
    )
    assert short_key.status_code == 400


def test_chacha20_encrypt_and_decrypt_endpoints():
    # Auto-generated key and nonce
    enc = client.post("/api/chacha20/encrypt", json={"plaintext": "ChaCha20 Stream Cipher!"})
    assert enc.status_code == 200
    enc_data = enc.json()
    assert len(enc_data["key_hex"]) == 64
    assert len(enc_data["nonce_hex"]) == 24
    assert len(enc_data["keystream_preview_hex"]) >= 32

    dec = client.post(
        "/api/chacha20/decrypt",
        json={
            "ciphertext_hex": enc_data["ciphertext_hex"],
            "key": enc_data["key_hex"],
            "nonce": enc_data["nonce_hex"],
            "counter": enc_data["counter"],
            "key_format": "hex",
        },
    )
    assert dec.status_code == 200
    assert dec.json()["plaintext"] == "ChaCha20 Stream Cipher!"


def test_chacha20_validation_errors():
    # Wrong key length
    assert (
        client.post(
            "/api/chacha20/encrypt",
            json={"plaintext": "hi", "key": "abcd", "key_format": "hex"},
        ).status_code
        == 400
    )
    # Wrong nonce length (Pydantic min_length=24 on decrypt, app converts to 400)
    assert (
        client.post(
            "/api/chacha20/decrypt",
            json={"ciphertext_hex": "00", "key": "00" * 32, "nonce": "00" * 4},
        ).status_code
        == 400
    )
    # Invalid key_format
    assert (
        client.post(
            "/api/otp/encrypt",
            json={"plaintext": "hi", "key": "abcd", "key_format": "base64"},
        ).status_code
        == 400
    )


# ==========================================
# SHAMIR'S SECRET SHARING ENDPOINT TESTS
# ==========================================


def test_shamir_integer_split_and_reconstruct():
    split_resp = client.post(
        "/api/shamir/split",
        json={"secret": "1234", "mode": "integer", "threshold": 3, "num_shares": 5, "prime": "1613"},
    )
    assert split_resp.status_code == 200
    split_data = split_resp.json()
    assert split_data["mode"] == "integer"
    assert split_data["prime"] == "1613"
    assert len(split_data["shares"]) == 5
    assert split_data["coefficients"][0] == "1234"

    subset = [split_data["shares"][0], split_data["shares"][2], split_data["shares"][4]]
    rec_resp = client.post(
        "/api/shamir/reconstruct",
        json={"shares": subset, "mode": "integer", "prime": split_data["prime"]},
    )
    assert rec_resp.status_code == 200
    rec_data = rec_resp.json()
    assert rec_data["secret"] == "1234"
    assert rec_data["shares_used"] == 3
    assert len(rec_data["lagrange_basis"]) == 3


def test_shamir_text_split_and_reconstruct():
    secret_msg = "Museum-Threshold-2026"
    split_resp = client.post(
        "/api/shamir/split",
        json={"secret": secret_msg, "mode": "text", "threshold": 3, "num_shares": 5},
    )
    assert split_resp.status_code == 200
    split_data = split_resp.json()
    assert split_data["mode"] == "text"
    assert len(split_data["shares"]) == 5

    subset = [split_data["shares"][1], split_data["shares"][3], split_data["shares"][4]]
    rec_resp = client.post(
        "/api/shamir/reconstruct",
        json={
            "shares": subset,
            "mode": "text",
            "prime": split_data["prime_hex"],
            "byte_length": split_data["byte_length"],
        },
    )
    assert rec_resp.status_code == 200
    rec_data = rec_resp.json()
    assert rec_data["secret_text"] == secret_msg
    assert rec_data["shares_used"] == 3


def test_shamir_validation_errors():
    # Non-prime modulus
    assert (
        client.post(
            "/api/shamir/split",
            json={"secret": "42", "mode": "integer", "threshold": 2, "num_shares": 3, "prime": "15"},
        ).status_code
        == 400
    )
    # threshold > num_shares
    assert (
        client.post(
            "/api/shamir/split",
            json={"secret": "42", "mode": "integer", "threshold": 4, "num_shares": 3, "prime": "1613"},
        ).status_code
        == 400
    )
    # Non-numeric secret in integer mode
    assert (
        client.post(
            "/api/shamir/split",
            json={"secret": "not-an-int", "mode": "integer", "threshold": 2, "num_shares": 3},
        ).status_code
        == 400
    )
    # Duplicate x in reconstruct
    assert (
        client.post(
            "/api/shamir/reconstruct",
            json={
                "shares": [{"x": 1, "y": "10"}, {"x": 1, "y": "20"}],
                "mode": "integer",
                "prime": "1613",
            },
        ).status_code
        == 400
    )


# ==========================================
# NEW HISTORICAL, MODERN/PQ & ATTACK LAB TESTS
# ==========================================


def test_adfgvx_and_jefferson_endpoints():
    adfgvx_enc = client.post(
        "/api/adfgvx/encrypt",
        json={"text": "ATTACK AT 1200", "transposition_key": "PRIVACY"},
    )
    assert adfgvx_enc.status_code == 200
    ct = adfgvx_enc.json()["ciphertext"]
    adfgvx_dec = client.post(
        "/api/adfgvx/decrypt",
        json={"text": ct, "transposition_key": "PRIVACY"},
    )
    assert adfgvx_dec.status_code == 200
    assert adfgvx_dec.json()["plaintext"] == "ATTACKAT1200"

    assert client.post("/api/adfgvx/decrypt", json={"text": "BAD", "transposition_key": "KEY"}).status_code == 400

    j_enc = client.post("/api/jefferson/encrypt", json={"text": "RETREAT", "offset": 5})
    assert j_enc.status_code == 200
    j_dec = client.post("/api/jefferson/decrypt", json={"text": j_enc.json()["ciphertext"], "offset": 5})
    assert j_dec.status_code == 200
    assert j_dec.json()["plaintext"] == "RETREAT"
    assert len(j_dec.json()["all_rows"]) == 25


def test_aes_gcm_lamport_and_hkdf_endpoints():
    key = "0123456789abcdef0123456789abcdef"
    gcm_enc = client.post(
        "/api/aes-gcm/encrypt",
        json={"plaintext": "AEAD Message", "key": key, "aad": "header=v1"},
    )
    assert gcm_enc.status_code == 200
    enc_data = gcm_enc.json()

    gcm_dec = client.post(
        "/api/aes-gcm/decrypt",
        json={
            "ciphertext_hex": enc_data["ciphertext_hex"],
            "key": key,
            "nonce_hex": enc_data["nonce_hex"],
            "tag_hex": enc_data["tag_hex"],
            "aad": "header=v1",
        },
    )
    assert gcm_dec.status_code == 200
    assert gcm_dec.json()["valid"] is True
    assert gcm_dec.json()["plaintext"] == "AEAD Message"

    gcm_tamper = client.post(
        "/api/aes-gcm/decrypt",
        json={
            "ciphertext_hex": enc_data["ciphertext_hex"],
            "key": key,
            "nonce_hex": enc_data["nonce_hex"],
            "tag_hex": enc_data["tag_hex"],
            "aad": "header=tampered",
        },
    )
    assert gcm_tamper.status_code == 200
    assert gcm_tamper.json()["valid"] is False

    lamport = client.post("/api/lamport/demo", json={"message": "Quantum Seal", "leaf_index": 1})
    assert lamport.status_code == 200
    assert lamport.json()["valid"] is True
    assert lamport.json()["tampered_valid"] is False

    hkdf_res = client.post(
        "/api/hkdf/derive",
        json={"ikm": "0b" * 22, "salt": "", "info": "session", "length": 42, "ikm_format": "hex"},
    )
    assert hkdf_res.status_code == 200
    assert len(hkdf_res.json()["okm_hex"]) == 84


def test_new_cryptanalysis_endpoints():
    ecdsa = client.post(
        "/api/cryptanalysis/ecdsa-nonce-reuse",
        json={"message1": "msg one", "message2": "msg two"},
    )
    assert ecdsa.status_code == 200
    assert ecdsa.json()["recovered_match"] is True

    oracle = client.post(
        "/api/cryptanalysis/padding-oracle",
        json={"plaintext": "ORACLE"},
    )
    assert oracle.status_code == 200
    assert oracle.json()["recovered_plaintext"] == "ORACLE"

    sub = client.post(
        "/api/cryptanalysis/substitution-crack",
        json={"ciphertext": "WKH TXLFN EURZQ IRA MXPSV RYHU WKH ODCB GRJ", "restarts": 3, "iterations": 150},
    )
    assert sub.status_code == 200
    assert len(sub.json()["best_key"]) == 26


def test_request_body_size_limit_returns_413():
    oversized_text = "A" * 70000
    res = client.post("/api/validate", json={"text": oversized_text})
    assert res.status_code == 413
    assert "exceeds maximum allowed size" in res.json()["detail"]


def test_rate_limit_returns_429(monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient
    from web.api.main import RateLimitMiddleware

    limited_app = FastAPI()

    @limited_app.get("/ping")
    def ping():
        return {"ok": True}

    limited_app.add_middleware(RateLimitMiddleware, max_requests=2, window_seconds=60.0)
    monkeypatch.setenv("ENABLE_TEST_RATE_LIMIT", "1")
    monkeypatch.delenv("DISABLE_RATE_LIMIT", raising=False)

    limited_client = TestClient(limited_app)
    assert limited_client.get("/ping").status_code == 200
    assert limited_client.get("/ping").status_code == 200
    blocked = limited_client.get("/ping")
    assert blocked.status_code == 429
    assert "Rate limit exceeded" in blocked.json()["detail"]


def test_rsa_pem_and_exponent_bounds():
    import base64
    from methods.modern.rsa import _parse_pem

    # Valid ~5.2 KB 4096-bit-scale private PEM (> 4096 bytes, <= 8192 bytes) must be accepted
    large_n = (1 << 4095) + 1
    large_d = (1 << 4094) + 3
    large_p = (1 << 2047) + 1
    large_q = (1 << 2047) + 3
    valid_4096_payload = base64.b64encode(
        f"{large_n}:65537:{large_d}:{large_p}:{large_q}".encode("utf-8")
    ).decode("utf-8")
    valid_4096_pem = (
        f"-----BEGIN RSA PRIVATE KEY-----\n{valid_4096_payload}\n-----END RSA PRIVATE KEY-----"
    ).encode("utf-8")
    assert len(valid_4096_pem) > 4096
    parsed = _parse_pem(
        valid_4096_pem,
        "-----BEGIN RSA PRIVATE KEY-----",
        "-----END RSA PRIVATE KEY-----",
    )
    assert parsed[0] == large_n

    oversized_pem = (
        "-----BEGIN RSA PUBLIC KEY-----\n"
        + ("A" * 8400)
        + "\n-----END RSA PUBLIC KEY-----"
    )
    res_pem = client.post("/api/rsa/encrypt", json={"plaintext": "hi", "public_key": oversized_pem})
    assert res_pem.status_code == 400

    # Keygen must reject exponents > 65537 so generated keys are always encryptable
    res_keygen_e = client.post("/api/rsa/keygen", json={"p": 61, "q": 53, "e": 65539})
    assert res_keygen_e.status_code == 400

    huge_e_payload = base64.b64encode(f"{65537}:{10**20}".encode("utf-8")).decode("utf-8")
    huge_e_pem = f"-----BEGIN RSA PUBLIC KEY-----\n{huge_e_payload}\n-----END RSA PUBLIC KEY-----"
    res_e = client.post("/api/rsa/encrypt", json={"plaintext": "hi", "public_key": huge_e_pem})
    assert res_e.status_code == 400

    huge_n = (1 << 4097) + 1
    huge_n_payload = base64.b64encode(f"{huge_n}:{65537}".encode("utf-8")).decode("utf-8")
    huge_n_pem = f"-----BEGIN RSA PUBLIC KEY-----\n{huge_n_payload}\n-----END RSA PUBLIC KEY-----"
    res_n = client.post("/api/rsa/encrypt", json={"plaintext": "hi", "public_key": huge_n_pem})
    assert res_n.status_code == 400





