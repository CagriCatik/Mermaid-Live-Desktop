import re
import ollama
from jinja2 import Environment, FileSystemLoader

# Setup Jinja2
# Assuming templates are in backend/templates
template_loader = FileSystemLoader(searchpath="./templates")
template_env = Environment(loader=template_loader)

def render_template(template_name, **kwargs):
    template = template_env.get_template(template_name)
    return template.render(**kwargs)

def extract_mermaid_code(content: str) -> tuple[str, str | None]:
    reasoning = None
    think_match = re.search(r'<think>(.*?)</think>', content, re.DOTALL)
    if think_match:
        reasoning = think_match.group(1).strip()
        content = re.sub(r'<think>.*?</think>', '', content, flags=re.DOTALL).strip()
    
    # Extract mermaid code block
    match = re.search(r'```(?:mermaid)?\s*\n(.*?)\n```', content, re.DOTALL)
    if match:
        return match.group(1).strip(), reasoning
    else:
        # Fallback for models that forget code blocks but output valid graph syntax
        # Look for common mermaid keywords
        if any(k in content for k in ['graph ', 'sequenceDiagram', 'classDiagram', 'erDiagram', 'flowchart ']):
             return content.strip(), reasoning
        else:
             return content.replace("```mermaid", "").replace("```", "").strip(), reasoning

def generate_mermaid_logic(semantic_text: str, model: str) -> tuple[str, str | None]:
    # Construct the prompt using Jinja2
    system_msg = render_template('system.j2')
    user_msg = render_template('user.j2', semantic_text=semantic_text)
    
    # Call Ollama
    response = ollama.chat(model=model, messages=[
        {
            'role': 'system',
            'content': system_msg,
        },
        {
            'role': 'user',
            'content': user_msg,
        },
    ], options={
        'temperature': 0.1, # Low temperature for determinism
    })
    
    content = response['message']['content']
    return extract_mermaid_code(content)

def repair_mermaid_logic(mermaid_code: str, error: str, model: str) -> tuple[str, str | None]:
    system_msg = render_template('repair_system.j2')
    user_msg = render_template('repair_user.j2', error=error, code=mermaid_code)
    
    response = ollama.chat(model=model, messages=[
        {'role': 'system', 'content': system_msg},
        {'role': 'user', 'content': user_msg},
    ], options={'temperature': 0.1})
    
    content = response['message']['content']
    return extract_mermaid_code(content)

def list_models():
    try:
        models_info = ollama.list()
        # Extract model names. Handles both object and dict responses
        models = []
        for m in models_info.get('models', []):
            if isinstance(m, dict):
                # Try 'name' or 'model' keys
                name = m.get('name') or m.get('model')
            else:
                # Try object attributes
                name = getattr(m, 'name', None) or getattr(m, 'model', None)
            
            if name and 'embed' not in name.lower():
                models.append(name)
        return models
    except Exception as e:
        print(f"Error fetching models: {e}")
        return []
