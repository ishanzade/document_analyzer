# Document Analyzer AI 📄🤖

An enterprise-grade RAG (Retrieval-Augmented Generation) application that allows users to chat with their PDF and Text documents. Built with **FastAPI**, **LangChain**, **Groq (Llama 3)**, and **ChromaDB**.

![UI Screenshot](https://via.placeholder.com/800x450?text=Document+Analyzer+UI+Preview)
*(Replace this with a real screenshot of your beautiful UI)*

## 🚀 Features

-   **Interactive Dashboard**: Premium dark-mode UI with sidebar navigation.
-   **Document Processing**: Ingests PDFs and Text files, splitting them into chunks for vector search.
-   **AI-Powered Q&A**: Uses Groq's `Llama-3.3-70b-versatile` model for high-speed, accurate answers.
-   **RAG Architecture**: Retrieval-Augmented Generation ensures answers are grounded in your document's content.
-   **Secure**: API keys are managed via environment variables, not the UI.

## 🛠️ Tech Stack

-   **Backend**: Python, FastAPI
-   **AI/LLM**: LangChain, Groq API, HuggingFace Embeddings (`all-MiniLM-L6-v2`)
-   **Vector Store**: ChromaDB
-   **Frontend**: HTML5, Vanilla CSS (Glassmorphism), JavaScript
-   **Utilities**: `pypdf`, `python-dotenv`

## 📦 Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/document-analyzer.git
    cd document-analyzer
    ```

2.  **Create a Virtual Environment**:
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```

3.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

    *Note: The first installation may take a few minutes as it downloads PyTorch and CUDA libraries for local embeddings.*

4.  **Configure Environment**:
    Copy the example env file and add your Groq API Key.
    ```bash
    cp .env.example .env
    nano .env
    ```
    Enter your key: `GROQ_API_KEY=your_key_here`

## 🏃‍♂️ Usage

1.  **Start the Server**:
    ```bash
    uvicorn main:app --reload
    ```

2.  **Access the App**:
    Open your browser to `http://localhost:8000`.

3.  **Upload & Chat**:
    -   Upload a PDF or TXT file using the sidebar widget.
    -   Wait for the "Document Ready" status.
    -   Ask questions in the chat window!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
