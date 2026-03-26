import easyocr
import re
import spacy
import sys

# Attempt to load spacy model, download if missing
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Downloading spacy model...")
    import subprocess
    subprocess.call([sys.executable, "-m", "spacy", "download", "en_core_web_sm"])
    nlp = spacy.load("en_core_web_sm")

def extract_text(image_path: str) -> str:
    """
    Extracts text using EasyOCR.
    """
    try:
        reader = easyocr.Reader(['en'], gpu=False) # Set False for broad compatibility in dev
        results = reader.readtext(image_path)
        extracted_text = " ".join([res[1] for res in results])
        return extracted_text
    except Exception as e:
        print(f"Error in OCR: {e}")
        return ""

def validate_semantics(text: str) -> float:
    """
    Validates semantic consistency using NLP and Regex.
    Returns a consistency score (0.0 to 1.0).
    """
    if not text or len(text.strip()) == 0:
        return 0.0
        
    score = 1.0 # Start with perfect score

    dates = re.findall(r'\b(\d{2}[/-]\d{2}[/-]\d{4})\b', text)
    if len(dates) == 0:
        # A standard document should likely have at least one date
        score -= 0.2

    if nlp is not None:
        doc = nlp(text)
        persons = [ent.text for ent in doc.ents if ent.label_ == 'PERSON']
        orgs = [ent.text for ent in doc.ents if ent.label_ == 'ORG']
        
        if len(persons) == 0 and len(orgs) == 0:
            # Missing entities could mean this is not a structured ID
            score -= 0.15

    # Simple logic heuristic: check if 'ID' or 'Document' or 'Name' exist
    if not any(word in text.lower() for word in ['id', 'name', 'signature', 'date']):
        score -= 0.1

    return float(max(0.0, min(score, 1.0)))
