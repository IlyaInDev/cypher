"""Steganography service using trailing spaces method."""


def embed(container_text: str, secret_message: str) -> str:
    """
    Embed a secret message into container text using trailing spaces.
    
    Each line represents one bit:
    - Line ends with space = 1
    - Line without trailing space = 0
    
    First 32 bits encode message length (in bytes).
    Remaining bits encode the message (UTF-8).
    """
    lines = container_text.splitlines()
    secret_bytes = secret_message.encode('utf-8')
    
    required_lines = calculate_required_lines(secret_message)
    if len(lines) < required_lines:
        raise ValueError(
            f"Недостаточно строк. Нужно минимум {required_lines} строк, "
            f"а в тексте только {len(lines)}"
        )
    
    length_bits = format(len(secret_bytes), '032b')
    message_bits = ''.join(format(byte, '08b') for byte in secret_bytes)
    all_bits = length_bits + message_bits
    
    result_lines = []
    bits_count = len(all_bits)
    
    for i, line in enumerate(lines):
        clean_line = line.rstrip()
        if i < bits_count and all_bits[i] == '1':
            clean_line += ' '
        result_lines.append(clean_line)
    
    return '\n'.join(result_lines)


def extract(text: str) -> str:
    """
    Extract a secret message from text with trailing spaces.
    
    Reads bits from each line:
    - Line ends with space = 1
    - Line without trailing space = 0
    
    First 32 bits = message length, then decode message.
    """
    lines = text.splitlines()
    
    bits = []
    for line in lines:
        if line.endswith(' '):
            bits.append('1')
        else:
            bits.append('0')
    
    if len(bits) < 32:
        raise ValueError("Не удалось извлечь сообщение: недостаточно строк")
    
    length_bits = ''.join(bits[:32])
    message_length = int(length_bits, 2)
    
    if message_length == 0:
        raise ValueError("Не удалось извлечь сообщение: длина равна 0")
    
    message_bits_needed = message_length * 8
    if len(bits) < 32 + message_bits_needed:
        raise ValueError("Не удалось извлечь сообщение: недостаточно данных")
    
    message_bits = ''.join(bits[32:32 + message_bits_needed])
    
    try:
        bytes_list = []
        for i in range(0, len(message_bits), 8):
            byte_str = message_bits[i:i + 8]
            bytes_list.append(int(byte_str, 2))
        
        return bytes(bytes_list).decode('utf-8')
    except Exception:
        raise ValueError("Не удалось извлечь сообщение: ошибка декодирования")


def calculate_required_lines(secret_message: str) -> int:
    """Calculate minimum number of lines required to hide a message."""
    message_bytes = secret_message.encode('utf-8')
    message_bits = len(message_bytes) * 8
    length_bits = 32
    return length_bits + message_bits
