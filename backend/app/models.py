from pydantic import BaseModel
from typing import Optional

class GenerateRequest(BaseModel):
    semantic_text: str
    model: str = "llama3.1"
    diagram_hint: Optional[str] = "auto"

class GenerateResponse(BaseModel):
    mermaid: str
    reasoning: Optional[str] = None

class RepairRequest(BaseModel):
    mermaid: str
    error: str
    model: str = "llama3.1"
