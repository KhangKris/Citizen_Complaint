from transformers import pipeline
from sentence_transformers import SentenceTransformer, util
import torch

# Categories: Infrastructure, Lighting, Environment, Traffic, Public Safety, Other
CATEGORIES = ["Infrastructure", "Lighting", "Environment", "Traffic", "Public Safety", "Other"]

EMERGENCY_KEYWORDS = ["fire", "accident", "flooding", "collapse", "explosion", "cháy", "tai nạn", "ngập", "sập", "nổ"]

class AIEngine:
    def __init__(self):
        # Using a multilingual/Vietnamese model for classification
        # For simplicity and speed in this demo, let's use a zero-shot classifier
        self.classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
        self.similarity_model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')

    def classify_report(self, description: str):
        # Zero-shot classification
        result = self.classifier(description, candidate_labels=CATEGORIES)
        return {
            "category": result["labels"][0],
            "confidence": result["scores"][0]
        }

    def detect_emergency(self, description: str):
        desc_lower = description.lower()
        for kw in EMERGENCY_KEYWORDS:
            if kw in desc_lower:
                return True
        return False

    def assign_priority(self, description: str, ai_category: str):
        if self.detect_emergency(description):
            return "High"
        if ai_category == "Infrastructure":
            return "Medium"
        return "Low"

    def check_duplicate(self, new_description: str, existing_descriptions: list):
        if not existing_descriptions:
            return False, 0.0
        
        # Calculate embeddings
        new_emb = self.similarity_model.encode(new_description, convert_to_tensor=True)
        existing_embs = self.similarity_model.encode(existing_descriptions, convert_to_tensor=True)
        
        # Compute cosine similarity
        cosine_scores = util.cos_sim(new_emb, existing_embs)
        max_score = torch.max(cosine_scores).item()
        
        if max_score > 0.85:
            return True, max_score
        return False, max_score

ai_engine = AIEngine()
