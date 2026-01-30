import sys
import os

print("Verifying setup...")

try:
    print("Importing modules...")
    from analyzer import DocumentProcessor
    from main import app
    print("Modules imported successfully.")
except ImportError as e:
    print(f"Import failed: {e}")
    sys.exit(1)

try:
    print("Initializing DocumentProcessor (this might download embedding models)...")
    # This might fail if the model needs to be downloaded and there's no internet, but we have internet.
    # It also checks if ChromaDB can be initialized.
    doc_processor = DocumentProcessor(persist_directory="test_db")
    print("DocumentProcessor initialized.")
except Exception as e:
    print(f"Initialization failed: {e}")
    sys.exit(1)

print("Setup verification passed!")
