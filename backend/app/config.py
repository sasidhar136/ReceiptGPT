import os
from pathlib import Path
from dotenv import load_dotenv

# Load env variables from root `.env` or local backend `.env`
load_dotenv(dotenv_path=Path(__file__).resolve().parent.parent.parent / '.env')
load_dotenv()

class Config:
    PORT = int(os.getenv("PORT", 5000))
    NODE_ENV = os.getenv("NODE_ENV", "development")
    DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password123@localhost:5432/receiptgpt")
    
    # API configuration
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    
    @property
    def api_key(self) -> str:
        return self.GEMINI_API_KEY or self.OPENAI_API_KEY
        
    @property
    def prefer_gemini(self) -> bool:
        key = self.GEMINI_API_KEY
        return bool(key and key != "your_gemini_key_here")

settings = Config()
