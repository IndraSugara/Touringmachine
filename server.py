from flask import Flask, request, jsonify, render_template
from turing import decimal_to_binary_turing_simulation

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/process_text', methods=['POST'])
def process_text():
    decimal_number = request.form.get('input_text')

    if not decimal_number or not decimal_number.isdigit() or int(decimal_number) < 0:
        return jsonify({"error": "Input harus berupa angka desimal non-negatif"}), 400

    try:
        result = decimal_to_binary_turing_simulation(decimal_number)
        #print(result)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Terjadi kesalahan pada server: {str(e)}"}), 500

