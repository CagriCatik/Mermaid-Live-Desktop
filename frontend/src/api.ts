import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export interface GenerateResponse {
  mermaid: string;
}

export const generateMermaid = async (semanticText: string, model: string = 'llama3.1'): Promise<string> => {
  const response = await axios.post<GenerateResponse>(`${API_BASE_URL}/generate/mermaid`, {
    semantic_text: semanticText,
    model,
  });
  return response.data.mermaid;
};

export const repairMermaid = async (mermaidCode: string, error: string, model: string = 'llama3.1'): Promise<string> => {
  const response = await axios.post<GenerateResponse>(`${API_BASE_URL}/repair/mermaid`, {
    mermaid: mermaidCode,
    error,
    model,
  });
  return response.data.mermaid;
};



export const getModels = async (): Promise<string[]> => {
  const response = await axios.get<{ models: string[] }>(`${API_BASE_URL}/models`);
  return response.data.models;
};
