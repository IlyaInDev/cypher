"""Caesar cipher encryption/decryption service."""


RUSSIAN_UPPER = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ"
RUSSIAN_LOWER = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя"

ENGLISH_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
ENGLISH_LOWER = "abcdefghijklmnopqrstuvwxyz"


def _shift_char(char: str, shift: int, alphabet: str) -> str:
    """Shift a character within an alphabet."""
    if char not in alphabet:
        return char
    index = alphabet.index(char)
    new_index = (index + shift) % len(alphabet)
    return alphabet[new_index]


def encrypt(text: str, key: int) -> str:
    """
    Encrypt text using Caesar cipher.
    
    C = (P + S) mod K
    where P - letter position, S - shift, K - alphabet size
    """
    result = []
    for char in text:
        if char in RUSSIAN_UPPER:
            result.append(_shift_char(char, key, RUSSIAN_UPPER))
        elif char in RUSSIAN_LOWER:
            result.append(_shift_char(char, key, RUSSIAN_LOWER))
        elif char in ENGLISH_UPPER:
            result.append(_shift_char(char, key, ENGLISH_UPPER))
        elif char in ENGLISH_LOWER:
            result.append(_shift_char(char, key, ENGLISH_LOWER))
        else:
            result.append(char)
    return "".join(result)


def decrypt(text: str, key: int) -> str:
    """
    Decrypt text using Caesar cipher.
    
    P = (C - S) mod K
    """
    return encrypt(text, -key)
