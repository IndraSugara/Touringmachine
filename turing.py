import json

def decimal_to_binary_turing_simulation(decimal):
    decimal = int(decimal)
    if decimal < 0:
        raise ValueError("Input harus berupa angka desimal non-negatif.")

    tape_length = 1000
    tape = ["_"] * tape_length
    head_position = tape_length // 2
    steps = []

    steps.append({
        "step": 0,
        "state": "q0",
        "tape": tape[:],
        "head_position": head_position,
        "action": "Inisialisasi dan memuat angka desimal ke pita"
    })

    current_state = "q0"
    number_str = str(decimal)
    for digit in number_str:
        tape[head_position] = digit
        steps.append({
            "step": len(steps),
            "state": current_state,
            "tape": tape[:],
            "head_position": head_position,
            "action": f"Menulis {digit} di posisi {head_position}"
        })
        head_position += 1

    current_state = "q_divide"
    steps.append({
        "step": len(steps),
        "state": current_state,
        "tape": tape[:],
        "head_position": head_position,
        "action": "Pindah ke state q_divide untuk memulai konversi"
    })

    step_count = len(steps)
    number = decimal

    while number > 0:
        remainder = number % 2
        number //= 2
        steps.append({
            "step": step_count,
            "state": current_state,
            "tape": tape[:],
            "head_position": head_position,
            "action": f"Membagi {number * 2 + remainder} -> {number}, Sisa = {remainder}"
        })
        step_count += 1

        current_state = "q_write"
        tape[head_position] = str(remainder)
        steps.append({
            "step": step_count,
            "state": current_state,
            "tape": tape[:],
            "head_position": head_position,
            "action": f"Menulis {remainder} di posisi {head_position}"
        })
        step_count += 1

        current_state = "q_continue"
        head_position -= 1
        steps.append({
            "step": step_count,
            "state": current_state,
            "tape": tape[:],
            "head_position": head_position,
            "action": "Menggeser kepala pita ke kiri untuk penulisan berikutnya"
        })
        step_count += 1

        current_state = "q_divide"

    current_state = "q_halt"
    steps.append({
        "step": step_count,
        "state": current_state,
        "tape": tape[:],
        "head_position": head_position + 1,
        "action": "Berhenti, konversi selesai"
    })

    binary_result = "".join([tape[i] for i in range(head_position + 1, tape_length // 2 + 1)])
    return {
        "binary_result": binary_result[::-1],
        "steps": steps,
    }
