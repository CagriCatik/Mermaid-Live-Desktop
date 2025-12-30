import requests
import time
import sys

def check_service(url, name):
    try:
        response = requests.get(url)
        print(f"[{'OK' if response.status_code == 200 else 'FAIL'}] {name} ({url}) - Status: {response.status_code}")
        return response.status_code == 200
    except Exception as e:
        print(f"[FAIL] {name} ({url}) - Error: {e}")
        return False

def verify_ollama():
    return check_service("http://localhost:11434", "Ollama")

def verify_backend():
    return check_service("http://127.0.0.1:8000/docs", "FastAPI Backend")

if __name__ == "__main__":
    print("Verifying services...")
    ollama_ok = verify_ollama()
    
    # We assume backend might not be running yet, so we just check ollama
    if not ollama_ok:
        print("WARNING: Ollama does not seem to be running on port 11434.")
        print("Please run 'ollama serve' in a separate terminal.")
    else:
        print("Ollama is reachable.")
        
    print("\nTo verify the full app:")
    print("1. Run 'start.bat' in the root directory.")
    print("2. Open http://localhost:5173 in your browser.")
    print("3. Try generating a diagram.")
