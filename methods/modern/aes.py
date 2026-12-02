"""AES symmetric encryption using manual AES-256-CTR in pure Python.

Reuses the AES block cipher from symmetric.py.
No external libraries are used.
"""

import secrets

try:
    from .symmetric import encrypt_block, key_expansion, generate_key
except ImportError:
    from symmetric import encrypt_block, key_expansion, generate_key

NONCE_SIZE = 12
BLOCK_SIZE = 16
MAX_CTR_PAYLOAD_BYTES = (1 << 32) * BLOCK_SIZE


def ctr_crypt_bytes(data: bytes, key: bytes, initial_counter_block: bytes) -> bytes:
    """Encrypt or decrypt raw bytes using AES-CTR with a 16-byte initial counter block.

    Supports 16-, 24-, and 32-byte AES keys (AES-128/192/256) per NIST SP 800-38A.
    """
    if len(initial_counter_block) != BLOCK_SIZE:
        raise ValueError(f"Initial counter block must be exactly {BLOCK_SIZE} bytes")
    round_keys = key_expansion(key)
    counter_int = int.from_bytes(initial_counter_block, "big")
    out_blocks: list[bytes] = []

    for offset in range(0, len(data), BLOCK_SIZE):
        block = data[offset:offset + BLOCK_SIZE]
        counter_block = (counter_int % (1 << 128)).to_bytes(BLOCK_SIZE, "big")
        keystream = encrypt_block(counter_block, round_keys)
        blen = len(block)
        xor_int = int.from_bytes(block, "big") ^ int.from_bytes(keystream[:blen], "big")
        out_blocks.append(xor_int.to_bytes(blen, "big"))
        counter_int += 1

    return b"".join(out_blocks)


def encrypt(message: str, key: bytes) -> tuple[bytes, bytes]:
    """Encrypt a message using AES-CTR mode (supports 16-, 24-, or 32-byte keys).

    Args:
        message: Plaintext message to encrypt
        key: 16-, 24-, or 32-byte AES key

    Returns:
        Tuple of (ciphertext, 12-byte nonce)
    """
    plaintext_bytes = message.encode('utf-8')
    if len(plaintext_bytes) > MAX_CTR_PAYLOAD_BYTES:
        raise ValueError("Plaintext exceeds 32-bit CTR block limit")
    nonce = secrets.token_bytes(NONCE_SIZE)
    ciphertext = ctr_crypt_bytes(plaintext_bytes, key, nonce + b"\x00\x00\x00\x00")
    return ciphertext, nonce


def decrypt(ciphertext: bytes, key: bytes, nonce: bytes) -> str:
    """Decrypt a message encrypted with AES-CTR mode (supports 16-, 24-, or 32-byte keys).

    Args:
        ciphertext: Encrypted payload bytes
        key: 16-, 24-, or 32-byte AES key
        nonce: 12-byte nonce

    Returns:
        Decrypted plaintext message string
    """
    if len(nonce) != NONCE_SIZE:
        raise ValueError(f"Nonce must be exactly {NONCE_SIZE} bytes")
    if len(ciphertext) > MAX_CTR_PAYLOAD_BYTES:
        raise ValueError("Ciphertext exceeds 32-bit CTR block limit")
    decrypted_bytes = ctr_crypt_bytes(ciphertext, key, nonce + b"\x00\x00\x00\x00")
    return decrypted_bytes.decode('utf-8')

def main():
    """Demonstrate AES-CTR encryption and decryption."""
    message = "Secret message for AES-CTR"
    key = generate_key()
    ciphertext, nonce = encrypt(message, key)
    decrypted = decrypt(ciphertext, key, nonce)

    print(f"Original: {message}")
    print(f"Key (hex): {key.hex()}")
    print(f"Nonce (hex): {nonce.hex()}")
    print(f"Ciphertext (hex): {ciphertext.hex()}")
    print(f"Decrypted: {decrypted}")

if __name__ == "__main__":
    main()
