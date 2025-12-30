from fastapi import APIRouter, HTTPException
from .models import GenerateRequest, GenerateResponse, RepairRequest
from .services import generate_mermaid_logic, repair_mermaid_logic, list_models

router = APIRouter()

@router.post("/generate/mermaid", response_model=GenerateResponse)
async def generate_mermaid(request: GenerateRequest):
    try:
        mermaid_code, reasoning = generate_mermaid_logic(request.semantic_text, request.model)
        return GenerateResponse(mermaid=mermaid_code, reasoning=reasoning)
    except Exception as e:
        print(f"Error generating mermaid: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/repair/mermaid", response_model=GenerateResponse)
async def repair_mermaid(request: RepairRequest):
    try:
        mermaid_code, reasoning = repair_mermaid_logic(request.mermaid, request.error, request.model)
        return GenerateResponse(mermaid=mermaid_code, reasoning=reasoning)
    except Exception as e:
        print(f"Error repairing mermaid: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models")
async def get_models():
    models = list_models()
    return {"models": models}
