"""Unit tests for AES-GCM authenticated encryption (AEAD)."""

import pytest
from methods.modern.aead import aes_gcm_decrypt, aes_gcm_encrypt


def test_aes_gcm_roundtrip_and_aad():
    """Verify AES-GCM encryption/decryption roundtrips with Associated Data."""
    key = bytes.fromhex("00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff")
    nonce = bytes.fromhex("cafebabefacedbaddecaf888")
    aad = b"header=museum-v1"

    enc = aes_gcm_encrypt("Secret AEAD Payload", key, nonce=nonce, aad=aad)
    dec = aes_gcm_decrypt(
        bytes.fromhex(enc["ciphertext_hex"]),
        key,
        nonce,
        bytes.fromhex(enc["tag_hex"]),
        aad=aad,
    )
    assert dec["valid"] is True
    assert dec["plaintext"] == "Secret AEAD Payload"


def test_aes_gcm_tamper_detection():
    """Verify tampering ciphertext or AAD fails GHASH tag verification."""
    key = b"K" * 32
    enc = aes_gcm_encrypt("Do not tamper", key, aad=b"user=alice")
    ct = bytearray.fromhex(enc["ciphertext_hex"])
    ct[0] ^= 0x01
    nonce = bytes.fromhex(enc["nonce_hex"])
    tag = bytes.fromhex(enc["tag_hex"])

    bad_ct = aes_gcm_decrypt(bytes(ct), key, nonce, tag, aad=b"user=alice")
    assert bad_ct["valid"] is False
    assert bad_ct["plaintext"] is None

    bad_aad = aes_gcm_decrypt(
        bytes.fromhex(enc["ciphertext_hex"]), key, nonce, tag, aad=b"user=admin"
    )
    assert bad_aad["valid"] is False


def test_aes_gcm_validation_errors():
    """Verify invalid key/nonce/tag lengths raise ValueError."""
    with pytest.raises(ValueError, match="key"):
        aes_gcm_encrypt("hi", b"short")
    with pytest.raises(ValueError, match="nonce"):
        aes_gcm_encrypt("hi", b"K" * 16, nonce=b"short")
    with pytest.raises(ValueError, match="tag"):
        aes_gcm_decrypt(b"", b"K" * 16, b"N" * 12, b"short")


@pytest.mark.parametrize(
    "vector",
    [
        # NIST SP 800-38D Test Case 1 (AES-128, empty PT, empty AAD)
        {
            "id": "TC1-AES128",
            "key": "00000000000000000000000000000000",
            "iv": "000000000000000000000000",
            "pt": "",
            "aad": "",
            "ct": "",
            "tag": "58e2fccefa7e3061367f1d57a4e7455a",
        },
        # NIST SP 800-38D Test Case 2 (AES-128, 16-byte PT, empty AAD)
        {
            "id": "TC2-AES128",
            "key": "00000000000000000000000000000000",
            "iv": "000000000000000000000000",
            "pt": "00000000000000000000000000000000",
            "aad": "",
            "ct": "0388dace60b6a392f328c2b971b2fe78",
            "tag": "ab6e47d42cec13bdf53a67b21257bddf",
        },
        # NIST SP 800-38D Test Case 3 (AES-128, 64-byte PT, empty AAD)
        {
            "id": "TC3-AES128",
            "key": "feffe9928665731c6d6a8f9467308308",
            "iv": "cafebabefacedbaddecaf888",
            "pt": "d9313225f88406e5a55909c5aff5269a"
            "86a7a9531534f7da2e4c303d8a318a72"
            "1c3c0c95956809532fcf0e2449a6b525"
            "b16aedf5aa0de657ba637b391aafd255",
            "aad": "",
            "ct": "42831ec2217774244b7221b784d0d49c"
            "e3aa212f2c02a4e035c17e2329aca12e"
            "21d514b25466931c7d8f6a5aac84aa05"
            "1ba30b396a0aac973d58e091473f5985",
            "tag": "4d5c2af327cd64a62cf35abd2ba6fab4",
        },
        # NIST SP 800-38D Test Case 4 (AES-128, 60-byte partial-block PT, 20-byte partial-block AAD)
        {
            "id": "TC4-AES128",
            "key": "feffe9928665731c6d6a8f9467308308",
            "iv": "cafebabefacedbaddecaf888",
            "pt": "d9313225f88406e5a55909c5aff5269a"
            "86a7a9531534f7da2e4c303d8a318a72"
            "1c3c0c95956809532fcf0e2449a6b525"
            "b16aedf5aa0de657ba637b39",
            "aad": "feedfacedeadbeeffeedfacedeadbeefabaddad2",
            "ct": "42831ec2217774244b7221b784d0d49c"
            "e3aa212f2c02a4e035c17e2329aca12e"
            "21d514b25466931c7d8f6a5aac84aa05"
            "1ba30b396a0aac973d58e091",
            "tag": "5bc94fbc3221a5db94fae95ae7121a47",
        },
        # NIST SP 800-38D Test Case 8 (AES-192, 16-byte PT, empty AAD)
        {
            "id": "TC8-AES192",
            "key": "000000000000000000000000000000000000000000000000",
            "iv": "000000000000000000000000",
            "pt": "00000000000000000000000000000000",
            "aad": "",
            "ct": "98e7247c07f0fe411c267e4384b0f600",
            "tag": "2ff58d80033927ab8ef4d4587514f0fb",
        },
        # NIST SP 800-38D Test Case 10 (AES-192, 60-byte PT, 20-byte AAD)
        {
            "id": "TC10-AES192",
            "key": "feffe9928665731c6d6a8f9467308308feffe9928665731c",
            "iv": "cafebabefacedbaddecaf888",
            "pt": "d9313225f88406e5a55909c5aff5269a"
            "86a7a9531534f7da2e4c303d8a318a72"
            "1c3c0c95956809532fcf0e2449a6b525"
            "b16aedf5aa0de657ba637b39",
            "aad": "feedfacedeadbeeffeedfacedeadbeefabaddad2",
            "ct": "3980ca0b3c00e841eb06fac4872a2757"
            "859e1ceaa6efd984628593b40ca1e19c"
            "7d773d00c144c525ac619d18c84a3f47"
            "18e2448b2fe324d9ccda2710",
            "tag": "2519498e80f1478f37ba55bd6d27618c",
        },
        # NIST SP 800-38D Test Case 14 (AES-256, 16-byte PT, empty AAD)
        {
            "id": "TC14-AES256",
            "key": "00000000000000000000000000000000"
            "00000000000000000000000000000000",
            "iv": "000000000000000000000000",
            "pt": "00000000000000000000000000000000",
            "aad": "",
            "ct": "cea7403d4d606b6e074ec5d3baf39d18",
            "tag": "d0d1c8a799996bf0265b98b5d48ab919",
        },
        # NIST SP 800-38D Test Case 15 (AES-256, 64-byte PT, empty AAD)
        {
            "id": "TC15-AES256",
            "key": "feffe9928665731c6d6a8f9467308308"
            "feffe9928665731c6d6a8f9467308308",
            "iv": "cafebabefacedbaddecaf888",
            "pt": "d9313225f88406e5a55909c5aff5269a"
            "86a7a9531534f7da2e4c303d8a318a72"
            "1c3c0c95956809532fcf0e2449a6b525"
            "b16aedf5aa0de657ba637b391aafd255",
            "aad": "",
            "ct": "522dc1f099567d07f47f37a32a84427d"
            "643a8cdcbfe5c0c97598a2bd2555d1aa"
            "8cb08e48590dbb3da7b08b1056828838"
            "c5f61e6393ba7a0abcc9f662898015ad",
            "tag": "b094dac5d93471bdec1a502270e3cc6c",
        },
        # NIST SP 800-38D Test Case 16 (AES-256, 60-byte PT, 20-byte AAD)
        {
            "id": "TC16-AES256",
            "key": "feffe9928665731c6d6a8f9467308308"
            "feffe9928665731c6d6a8f9467308308",
            "iv": "cafebabefacedbaddecaf888",
            "pt": "d9313225f88406e5a55909c5aff5269a"
            "86a7a9531534f7da2e4c303d8a318a72"
            "1c3c0c95956809532fcf0e2449a6b525"
            "b16aedf5aa0de657ba637b39",
            "aad": "feedfacedeadbeeffeedfacedeadbeefabaddad2",
            "ct": "522dc1f099567d07f47f37a32a84427d"
            "643a8cdcbfe5c0c97598a2bd2555d1aa"
            "8cb08e48590dbb3da7b08b1056828838"
            "c5f61e6393ba7a0abcc9f662",
            "tag": "76fc6ece0f4e1768cddf8853bb2d551b",
        },
    ],
    ids=lambda v: v["id"],
)
def test_sp800_38d_gcm_kats(vector: dict[str, str]):
    """Verify official NIST SP 800-38D 96-bit IV AES-GCM KAT vectors and 1-bit tampers."""
    key = bytes.fromhex(vector["key"])
    iv = bytes.fromhex(vector["iv"])
    aad = bytes.fromhex(vector["aad"])
    expected_ct = bytes.fromhex(vector["ct"])
    expected_tag = bytes.fromhex(vector["tag"])

    enc = aes_gcm_encrypt(bytes.fromhex(vector["pt"]), key, nonce=iv, aad=aad)
    assert enc["ciphertext_hex"] == vector["ct"], vector["id"]
    assert enc["tag_hex"] == vector["tag"], vector["id"]

    dec = aes_gcm_decrypt(expected_ct, key, iv, expected_tag, aad=aad)
    assert dec["valid"] is True, vector["id"]
    assert dec["plaintext_hex"] == vector["pt"], vector["id"]

    # 1-bit tag tamper must fail verification without releasing plaintext
    bad_tag = bytearray(expected_tag)
    bad_tag[-1] ^= 0x01
    tag_res = aes_gcm_decrypt(expected_ct, key, iv, bytes(bad_tag), aad=aad)
    assert tag_res["valid"] is False
    assert tag_res["plaintext"] is None
    assert "plaintext_hex" not in tag_res

    # 1-bit ciphertext tamper (when non-empty) must fail verification without releasing plaintext
    if expected_ct:
        bad_ct = bytearray(expected_ct)
        bad_ct[0] ^= 0x01
        ct_res = aes_gcm_decrypt(bytes(bad_ct), key, iv, expected_tag, aad=aad)
        assert ct_res["valid"] is False
        assert ct_res["plaintext"] is None
        assert "plaintext_hex" not in ct_res

    # 1-bit AAD tamper (when non-empty) must fail verification without releasing plaintext
    if aad:
        bad_aad = bytearray(aad)
        bad_aad[0] ^= 0x01
        aad_res = aes_gcm_decrypt(expected_ct, key, iv, expected_tag, aad=bytes(bad_aad))
        assert aad_res["valid"] is False
        assert aad_res["plaintext"] is None
        assert "plaintext_hex" not in aad_res
