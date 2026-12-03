"""Unit tests for methods.modern.ecc (secp256r1 ECDH and ECDSA)."""

import hashlib
import pytest

from methods.modern import ecc


def test_generator_and_curve_invariants():
    """Test curve invariants: generator on-curve, infinity identity, order n*G."""
    assert ecc.is_on_curve(ecc.P256_G) is True
    assert ecc.is_on_curve(None) is True
    assert ecc.is_on_curve((0, 0)) is False
    assert ecc.is_on_curve((-1, ecc.P256_GY)) is False

    # Point at infinity identity and inverse
    assert ecc.point_add(ecc.P256_G, None) == ecc.P256_G
    assert ecc.point_add(None, ecc.P256_G) == ecc.P256_G
    neg_g = (ecc.P256_GX, (ecc.P256_P - ecc.P256_GY) % ecc.P256_P)
    assert ecc.point_add(ecc.P256_G, neg_g) is None

    # Doubling matches scalar_mult(2, G) and order N * G == infinity
    assert ecc.point_add(ecc.P256_G, ecc.P256_G) == ecc.scalar_mult(2, ecc.P256_G)
    assert ecc.scalar_mult(0, ecc.P256_G) is None
    assert ecc.scalar_mult(ecc.P256_N, ecc.P256_G) is None


def test_pick_keys_and_derive_public_key():
    """Test pick_keys returns valid privates and their derived public keys."""
    priv, pub = ecc.pick_keys()
    assert 1 <= priv < ecc.P256_N
    assert ecc.is_on_curve(pub) is True
    assert ecc.derive_public_key(priv) == pub


def test_ecdh_shared_secret_agreement():
    """Test that ECDH key agreement produces the same shared secret on both sides."""
    alice_priv, alice_pub = ecc.pick_keys()
    bob_priv, bob_pub = ecc.pick_keys()

    alice_point, alice_secret = ecc.ecdh_shared_secret(alice_priv, bob_pub)
    bob_point, bob_secret = ecc.ecdh_shared_secret(bob_priv, alice_pub)

    assert alice_point == bob_point
    assert alice_secret == bob_secret
    assert len(alice_secret) == 64  # SHA-256 hex


def test_ecdsa_sign_and_verify_roundtrip():
    """Test ECDSA sign/verify round-trip including tampered message and bad key."""
    priv, pub = ecc.pick_keys()
    message = "Elliptic Curve Digital Signature Test"
    sig = ecc.ecdsa_sign(message, priv)
    assert ecc.ecdsa_verify(message, sig, pub) is True
    assert ecc.ecdsa_verify(message.encode("utf-8"), sig, pub) is True

    # Tampered message fails
    assert ecc.ecdsa_verify("Elliptic Curve Digital Signature Test!", sig, pub) is False

    # Tampered signature fails
    r_val, s_val = sig
    assert ecc.ecdsa_verify(message, (r_val, (s_val + 1) % ecc.P256_N), pub) is False

    # Wrong public key fails
    _, other_pub = ecc.pick_keys()
    assert ecc.ecdsa_verify(message, sig, other_pub) is False


def test_ecdsa_deterministic_nonce_and_bounds():
    """Test ECDSA with RFC 6979 App. A.2.5 P-256 KAT vectors and out-of-range r/s."""
    priv = 0xC9AFA9D845BA75166B5C215767B1D6934E50C3DB36E89B127B8A622B120F6721
    expected_ux = 0x60FED4BA255A9D31C961EB74C6356D68C049B8923B61FA6CE669622E60F29FB6
    expected_uy = 0x7903FE1008B8BC99A41AE9E95628BC64F2F1B20C2D7E9F5177A3C294D4462299

    pub = ecc.derive_public_key(priv)
    assert pub == (expected_ux, expected_uy)

    # RFC 6979 Appendix A.2.5: message = "sample"
    k_sample = 0xA6E3C57DD01ABE90086538398355DD4C3B17AA873382B0F24D6129493D8AAD60
    r_sample = 0xEFD48B2AACB6A8FD1140DD9CD45E81D69D2C877B56AAF991C34D0EA84EAF3716
    s_sample = 0xF7CB1C942D657C41D436C7A1B6E29F65F3E900DBB9AFF4064DC4AB2F843ACDA8
    sig_sample = ecc.ecdsa_sign("sample", priv, nonce_k=k_sample)
    assert sig_sample == (r_sample, s_sample)
    assert ecc.ecdsa_verify("sample", sig_sample, pub) is True

    # RFC 6979 Appendix A.2.5: message = "test"
    k_test = 0xD16B6AE827F17175E040871A1C7EC3500192C4C92677336EC2537ACAEE0008E0
    r_test = 0xF1ABB023518351CD71D881567B1EA663ED3EFCF6C5132B354F28D3B0B7D38367
    s_test = 0x019F4113742A2B14BD25926B49C649155F267E60D3814B4C0CC84250E46F0083
    sig_test = ecc.ecdsa_sign("test", priv, nonce_k=k_test)
    assert sig_test == (r_test, s_test)
    assert ecc.ecdsa_verify("test", sig_test, pub) is True

    # Out-of-range r or s returns False
    assert ecc.ecdsa_verify("sample", (0, sig_sample[1]), pub) is False
    assert ecc.ecdsa_verify("sample", (sig_sample[0], ecc.P256_N), pub) is False


def test_rfc5903_ecdh_p256_kat():
    """Verify ECDH P-256 shared-point agreement against RFC 5903 Sec 8.1 / NIST P-256 KAT."""
    d_a = 0xC88F01F510D9AC3F70A292DAA2316DE544E9AAB8AFE84049C62A9C57862D1433
    q_a_expected = (
        0xDAD0B65394221CF9B051E1FECA5787D098DFE637FC90B9EF945D0C3772581180,
        0x5271A0461CDB8252D61F1C456FA3E59AB1F45B33ACCF5F58389E0577B8990BB3,
    )
    d_b = 0xC6EF9C5D78AE012A011164ACB397CE2088685D8F06BF9BE0B283AB46476BEE53
    q_b_expected = (
        0xD12DFB5289C8D4F81208B70270398C342296970A0BCCB74C736FC7554494BF63,
        0x56FBF3CA366CC23E8157854C13C58D6AAC23F046ADA30F8353E74F33039872AB,
    )
    expected_shared_x = 0xD6840F6B42F6EDAFD13116E0E12565202FEF8E9ECE7DCE03812464D04B9442DE
    assert ecc.derive_public_key(d_a) == q_a_expected
    assert ecc.derive_public_key(d_b) == q_b_expected

    point_ab, secret_ab = ecc.ecdh_shared_secret(d_a, q_b_expected)
    point_ba, secret_ba = ecc.ecdh_shared_secret(d_b, q_a_expected)
    assert point_ab == point_ba
    assert point_ab[0] == expected_shared_x
    assert secret_ab == secret_ba
    assert secret_ab == hashlib.sha256(expected_shared_x.to_bytes(32, "big")).hexdigest()
    assert ecc.is_on_curve(point_ab) is True


def test_ecc_validation_errors():
    """Test that ECC validation raises ValueError/TypeError for invalid inputs."""
    with pytest.raises(ValueError):
        ecc.derive_public_key(0)
    with pytest.raises(ValueError):
        ecc.derive_public_key(ecc.P256_N)
    with pytest.raises(TypeError):
        ecc.derive_public_key(True)  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        ecc.scalar_mult(-1, ecc.P256_G)
    with pytest.raises(ValueError):
        ecc.ecdh_shared_secret(1, None)  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        ecc.ecdh_shared_secret(1, (1, 2))
