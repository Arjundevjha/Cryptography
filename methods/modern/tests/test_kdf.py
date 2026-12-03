"""Unit tests for RFC 5869 HKDF-SHA256."""

import pytest
from methods.modern.kdf import hkdf_derive, hkdf_expand, hkdf_extract


def test_rfc5869_test_vector_1():
    """Verify RFC 5869 Appendix A.1 SHA-256 test vector."""
    ikm = bytes.fromhex("0b" * 22)
    salt = bytes.fromhex("000102030405060708090a0b0c")
    info = bytes.fromhex("f0f1f2f3f4f5f6f7f8f9")
    res = hkdf_derive(ikm=ikm, salt=salt, info=info, length=42)
    assert res["prk_hex"] == "077709362c2e32df0ddc3f0dc47bba6390b6c73bb50f9c3122ec844ad7c2b3e5"
    assert res["okm_hex"] == (
        "3cb25f25faacd57a90434f64d0362f2a"
        "2d2d0a90cf1a5a4c5db02d56ecc4c5bf"
        "34007208d5b887185865"
    )
    assert len(res["blocks"]) == 2


def test_rfc5869_test_vector_2_longer_inputs():
    """Verify RFC 5869 Appendix A.2 SHA-256 test vector with longer inputs."""
    ikm = bytes(range(0x00, 0x50))
    salt = bytes(range(0x60, 0xB0))
    info = bytes(range(0xB0, 0x100))
    res = hkdf_derive(ikm=ikm, salt=salt, info=info, length=82)
    assert res["prk_hex"] == (
        "06a6b88c5853361a06104c9ceb35b45c"
        "ef760014904671014a193f40c15fc244"
    )
    assert res["okm_hex"] == (
        "b11e398dc80327a1c8e7f78c596a4934"
        "4f012eda2d4efad8a050cc4c19afa97c"
        "59045a99cac7827271cb41c65e590e09"
        "da3275600c2f09b8367793a9aca3db71"
        "cc30c58179ec3e87c14c01d5c1f3434f"
        "1d87"
    )


def test_rfc5869_test_vector_3_empty_salt_and_info():
    """Verify RFC 5869 Appendix A.3 SHA-256 test vector with empty salt and info."""
    ikm = bytes.fromhex("0b" * 22)
    res = hkdf_derive(ikm=ikm, salt=b"", info=b"", length=42)
    assert res["prk_hex"] == (
        "19ef24a32c717b167f33a91d6f648bdf"
        "96596776afdb6377ac434c1c293ccb04"
    )
    assert res["okm_hex"] == (
        "8da4e775a563c18f715f802a063c5a31"
        "b8a11f5c5ee1879ec3454e5f3c738d2d"
        "9d201395faa4b61a96c8"
    )


def test_hkdf_validation_errors():
    """Verify invalid inputs raise ValueError."""
    with pytest.raises(ValueError, match="ikm"):
        hkdf_derive(b"")
    with pytest.raises(ValueError, match="length"):
        hkdf_expand(hkdf_extract(b"", b"secret"), b"", 0)
    with pytest.raises(ValueError, match="prk"):
        hkdf_expand(b"short", b"", 32)
