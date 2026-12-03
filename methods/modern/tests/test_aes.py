"""Unit tests for the AES symmetric block cipher (CTR encryption/decryption)."""

import os
from unittest.mock import patch

import pytest

from methods.modern.aes import (
    BLOCK_SIZE,
    NONCE_SIZE,
    ctr_crypt_bytes,
    decrypt,
    encrypt,
)

# Use the KAT generated earlier
KAT_KEY = bytes.fromhex("000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f")
KAT_NONCE = bytes.fromhex("000102030405060708090a0b")
KAT_PLAINTEXT = (
    "Hello, World! This is a Known Answer Test for AES-256-CTR. It should be long enough."
)
KAT_CIPHERTEXT = bytes.fromhex(
    "f5b920a6de7c469bae8c07689b336ade9db1fb74b0a8648330fc786b332ac0a2"
    "3475b369e5b1a768f961f1e4c3c93928d0fbb501c6561c286a49c5cc694973da"
    "6e65c2988fa377b818cb118aa8e246579b3e08a3"
)

def test_aes_encrypt_kat():
    """Known Answer Test for AES-256-CTR encryption."""
    with patch('secrets.token_bytes', return_value=KAT_NONCE):
        ciphertext, nonce = encrypt(KAT_PLAINTEXT, KAT_KEY)

    assert nonce == KAT_NONCE
    assert ciphertext == KAT_CIPHERTEXT

def test_aes_decrypt_kat():
    """Known Answer Test for AES-256-CTR decryption."""
    decrypted = decrypt(KAT_CIPHERTEXT, KAT_KEY, KAT_NONCE)
    assert decrypted == KAT_PLAINTEXT

def test_aes_encrypt_decrypt_roundtrip():

    """Test encrypt/decrypt round-trip with a 256-bit key."""
    key = os.urandom(32)  # os.urandom is fine for random test data
    message = "A test message with arbitrary length!"
    ciphertext, nonce = encrypt(message, key)
    decrypted = decrypt(ciphertext, key, nonce)

    assert decrypted == message
    assert len(nonce) == NONCE_SIZE

def test_aes_128_encrypt_decrypt_roundtrip():
    """Test that encrypting and decrypting a message recovers the original with 128-bit key."""
    key = os.urandom(16)
    message = "AES-128 test message with 16-byte key!"
    ciphertext, nonce = encrypt(message, key)
    decrypted = decrypt(ciphertext, key, nonce)

    assert decrypted == message
    assert len(nonce) == NONCE_SIZE

def test_aes_encrypt_empty_message():
    """Test encryption of an empty string."""
    key = os.urandom(32)
    ciphertext, nonce = encrypt("", key)

    assert ciphertext == b""
    assert len(nonce) == NONCE_SIZE

    decrypted = decrypt(ciphertext, key, nonce)
    assert decrypted == ""

def test_aes_encrypt_unique_nonces():
    """Test that consecutive encrypt calls generate unique nonces."""
    key = os.urandom(32)
    message = "Message"
    _, nonce1 = encrypt(message, key)
    _, nonce2 = encrypt(message, key)

    assert nonce1 != nonce2

def test_aes_long_message():
    """Test encryption and decryption with a message larger than multiple blocks."""
    key = os.urandom(32)
    message = "A" * (BLOCK_SIZE * 5 + 7)  # 5 full blocks + partial block
    ciphertext, nonce = encrypt(message, key)

    assert len(ciphertext) == len(message.encode('utf-8'))

    decrypted = decrypt(ciphertext, key, nonce)
    assert decrypted == message


def test_aes_decrypt_invalid_nonce_length():
    """Test that calling decrypt with an invalid nonce length raises ValueError."""
    key = os.urandom(32)
    ciphertext = b"testciphertext"
    with pytest.raises(ValueError, match="Nonce must be exactly 12 bytes"):
        decrypt(ciphertext, key, nonce=b"invalid_nonce")


@pytest.mark.parametrize(
    ("name", "key_hex", "expected_ct_hex"),
    [
        (
            "SP800-38A F.5.1 CTR-AES128",
            "2b7e151628aed2a6abf7158809cf4f3c",
            "874d6191b620e3261bef6864990db6ce"
            "9806f66b7970fdff8617187bb9fffdff"
            "5ae4df3edbd5d35e5b4f09020db03eab"
            "1e031dda2fbe03d1792170a0f3009cee",
        ),
        (
            "SP800-38A F.5.3 CTR-AES192",
            "8e73b0f7da0e6452c810f32b809079e5"
            "62f8ead2522c6b7b",
            "1abc932417521ca24f2b0459fe7e6e0b"
            "090339ec0aa6faefd5ccc2c6f4ce8e94"
            "1e36b26bd1ebc670d1bd1d665620abf7"
            "4f78a7f6d29809585a97daec58c6b050",
        ),
        (
            "SP800-38A F.5.5 CTR-AES256",
            "603deb1015ca71be2b73aef0857d7781"
            "1f352c073b6108d72d9810a30914dff4",
            "601ec313775789a5b7a7f504bbf3d228"
            "f443e3ca4d62b59aca84e990cacaf5c5"
            "2b0930daa23de94ce87017ba2d84988d"
            "dfc9c58db67aada613c2dd08457941a6",
        ),
    ],
)
def test_sp800_38a_ctr_kats(name: str, key_hex: str, expected_ct_hex: str):
    """NIST SP 800-38A Appendix F.5.1/F.5.3/F.5.5 CTR-AES128/192/256 KATs."""
    init_counter_block = bytes.fromhex("f0f1f2f3f4f5f6f7f8f9fafbfcfdfeff")
    plaintext = bytes.fromhex(
        "6bc1bee22e409f96e93d7e117393172a"
        "ae2d8a571e03ac9c9eb76fac45af8e51"
        "30c81c46a35ce411e5fbc1191a0a52ef"
        "f69f2445df4f9b17ad2b417be66c3710"
    )
    key = bytes.fromhex(key_hex)
    expected_ct = bytes.fromhex(expected_ct_hex)

    ct = ctr_crypt_bytes(plaintext, key, init_counter_block)
    assert ct == expected_ct, name
    assert ctr_crypt_bytes(ct, key, init_counter_block) == plaintext, name


def test_ctr_crypt_bytes_edge_and_negative_cases():
    """Verify ctr_crypt_bytes handles empty/partial blocks, wrap-around, and invalid inputs."""
    key = bytes.fromhex("2b7e151628aed2a6abf7158809cf4f3c")
    ctr = bytes.fromhex("f0f1f2f3f4f5f6f7f8f9fafbfcfdfeff")

    # Empty input
    assert ctr_crypt_bytes(b"", key, ctr) == b""

    # Partial-block lengths (1, 15, 17 bytes)
    for size in (1, 15, 17):
        payload = bytes(range(size))
        encrypted = ctr_crypt_bytes(payload, key, ctr)
        assert len(encrypted) == size
        assert ctr_crypt_bytes(encrypted, key, ctr) == payload

    # 128-bit counter wrap-around (0xFF..FF -> 0x00..00)
    wrap_ctr = b"\xff" * 16
    two_blocks = b"A" * 32
    wrapped_ct = ctr_crypt_bytes(two_blocks, key, wrap_ctr)
    assert ctr_crypt_bytes(wrapped_ct, key, wrap_ctr) == two_blocks

    # Invalid counter block length and invalid key length
    with pytest.raises(ValueError, match="Initial counter block"):
        ctr_crypt_bytes(b"abc", key, b"short")
    with pytest.raises(ValueError):
        ctr_crypt_bytes(b"abc", b"short-key", ctr)
