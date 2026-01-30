import os
from typing import List
from dotenv import load_dotenv

load_dotenv()
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_community.embeddings import SentenceTransformerEmbeddings
from langchain_groq import ChatGroq
from langchain_classic.chains import RetrievalQA

class DocumentProcessor:
    def __init__(self, persist_directory: str = "db"):
        self.persist_directory = persist_directory
        # Use a local embedding model to avoid API costs for embeddings
        self.embedding_function = SentenceTransformerEmbeddings(model_name="all-MiniLM-L6-v2")
        self.vector_store = None
        self._load_vector_store()

    def _load_vector_store(self):
        """Loads the vector store from disk if it exists."""
        if os.path.exists(self.persist_directory):
            self.vector_store = Chroma(
                persist_directory=self.persist_directory,
                embedding_function=self.embedding_function
            )
        else:
            self.vector_store = None

    def ingest_document(self, file_path: str) -> str:
        """Loads a document, splits it, and adds it to the vector store."""
        ext = os.path.splitext(file_path)[1].lower()
        if ext == ".pdf":
            loader = PyPDFLoader(file_path)
        elif ext == ".txt":
            loader = TextLoader(file_path)
        else:
            raise ValueError(f"Unsupported file type: {ext}")

        documents = loader.load()
        
        # Split text into chunks
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        chunks = text_splitter.split_documents(documents)

        # Create or update vector store
        if self.vector_store is None:
            self.vector_store = Chroma.from_documents(
                documents=chunks,
                embedding=self.embedding_function,
                persist_directory=self.persist_directory
            )
        else:
            self.vector_store.add_documents(chunks)
        
        return f"Processed {len(chunks)} chunks from {os.path.basename(file_path)}"

    def query(self, question: str) -> str:
        """Queries the vector store using an LLM."""
        if not self.vector_store:
            return "No documents processed yet. Please upload a file first."
        
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            return "API Key is missing. Please set GROQ_API_KEY in .env file."

        # Initialize LLM
        llm = ChatGroq(groq_api_key=api_key, model_name="llama-3.3-70b-versatile", temperature=0)

        # Create QA chain
        qa_chain = RetrievalQA.from_chain_type(
            llm=llm,
            chain_type="stuff",
            retriever=self.vector_store.as_retriever(search_kwargs={"k": 3}),
            return_source_documents=True
        )

        result = qa_chain.invoke({"query": question})
        return result["result"]

    def reset_db(self):
        """Clears the vector store."""
        if self.vector_store:
            self.vector_store.delete_collection()
            self.vector_store = None
