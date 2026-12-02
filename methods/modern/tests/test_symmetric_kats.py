"""Official NIST FIPS 197 and SP 800-38A CBC Known-Answer Tests for symmetric.py."""

from methods.modern.symmetric import (
    BLOCK_SIZE,
    decrypt_block,
    encrypt_block,
    key_expansion,
)


def test_fips_197_appendix_b_cipher_example():
    """NIST FIPS 197 Appendix B: AES-128 block cipher example."""
    key = bytes.fromhex("2b7e151628aed2a6abf7158809cf4f3c")
    plaintext = bytes.fromhex("3243f6a8885a308d313198a2e0370734")
    expected_ct = bytes.fromhex("3925841d02dc09fbdc118597196a0b32")

    round_keys = key_expansion(key)
    ct = encrypt_block(plaintext, round_keys)
    assert ct == expected_ct
    assert decrypt_block(ct, round_keys) == plaintext


def test_fips_197_appendix_c1_aes128():
    """NIST FIPS 197 Appendix C.1: AES-128 key expansion, encrypt, decrypt."""
    key = bytes.fromhex("000102030405060708090a0b0c0d0e0f")
    plaintext = bytes.fromhex("00112233445566778899aabbccddeeff")
    expected_ct = bytes.fromhex("69c4e0d86a7b0430d8cdb78070b4c55a")

    round_keys = key_expansion(key)
    assert len(round_keys) == 11
    ct = encrypt_block(plaintext, round_keys)
    assert ct == expected_ct
    assert decrypt_block(ct, round_keys) == plaintext


def test_fips_197_appendix_c2_aes192():
    """NIST FIPS 197 Appendix C.2: AES-192 key expansion, encrypt, decrypt."""
    key = bytes.fromhex("000102030405060708090a0b0c0d0e0f1011121314151617")
    plaintext = bytes.fromhex("00112233445566778899aabbccddeeff")
    expected_ct = bytes.fromhex("dda97ca4864cdfe06eaf70a0ec0d7191")

    round_keys = key_expansion(key)
    assert len(round_keys) == 13
    ct = encrypt_block(plaintext, round_keys)
    assert ct == expected_ct
    assert decrypt_block(ct, round_keys) == plaintext


def test_fips_197_appendix_c3_aes256():
    """NIST FIPS 197 Appendix C.3: AES-256 key expansion, encrypt, decrypt."""
    key = bytes.fromhex(
        "000102030405060708090a0b0c0d0e0f"
        "101112131415161718191a1b1c1d1e1f"
    )
    plaintext = bytes.fromhex("00112233445566778899aabbccddeeff")
    expected_ct = bytes.fromhex("8ea2b7ca516745bfeafc49904b496089")

    round_keys = key_expansion(key)
    assert len(round_keys) == 15
    ct = encrypt_block(plaintext, round_keys)
    assert ct == expected_ct
    assert decrypt_block(ct, round_keys) == plaintext


def test_sp800_38a_appendix_f25_cbc_aes256():
    """NIST SP 800-38A Appendix F.2.5: CBC-AES256 encrypt & decrypt (no padding)."""
    key = bytes.fromhex(
        "603deb1015ca71be2b73aef0857d7781"
        "1f352c073b6108d72d9810a30914dff4"
    )
    iv = bytes.fromhex("000102030405060708090a0b0c0d0e0f")
    plaintext = bytes.fromhex(
        "6bc1bee22e409f96e93d7e117393172a"
        "ae2d8a571e03ac9c9eb76fac45af8e51"
        "30c81c46a35ce411e5fbc1191a0a52ef"
        "f69f2445df4f9b17ad2b417be66c3710"
    )
    expected_ct = bytes.fromhex(
        "f58c4c04d6e5f1ba779eabfb5f7bfbd6"
        "9cfc4e967edb808d679f777bc6702c7d"
        "39f23369a9d9bacfa530e26304231461"
        "b2eb05e2c39be9fcda6c19078c6a9d1b"
    )

    round_keys = key_expansion(key)
    prev = iv
    ct_blocks = []
    for offset in range(0, len(plaintext), BLOCK_SIZE):
        block = plaintext[offset:offset + BLOCK_SIZE]
        xored = (
            int.from_bytes(block, "big") ^ int.from_bytes(prev, "big")
        ).to_bytes(BLOCK_SIZE, "big")
        enc = encrypt_block(xored, round_keys)
        ct_blocks.append(enc)
        prev = enc

    ct = b"".join(ct_blocks)
    assert ct == expected_ct

    prev = iv
    pt_blocks = []
    for offset in range(0, len(ct), BLOCK_SIZE):
        block = ct[offset:offset + BLOCK_SIZE]
        dec = decrypt_block(block, round_keys)
        xored = (
            int.from_bytes(dec, "big") ^ int.from_bytes(prev, "big")
        ).to_bytes(BLOCK_SIZE, "big")
        pt_blocks.append(xored)
        prev = block

    assert b"".join(pt_blocks) == plaintext
