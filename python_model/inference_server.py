#!/usr/bin/env python3
"""
Vyon AI Inference Server - Runs as subprocess from Node.js
Reads queries from stdin, returns JSON intent classifications.
"""
import sys, json, pickle, os, re
import torch

# Add parent to path
sys.path.insert(0, os.path.dirname(__file__))
from train import IntentClassifier, text_to_tensor

MODEL_DIR = os.path.dirname(__file__)

# Load vocab and labels
with open(os.path.join(MODEL_DIR, 'vocab.pkl'), 'rb') as f:
    data = pickle.load(f)
vocab = data['vocab']
labels = data['labels']

# Load model
checkpoint = torch.load(os.path.join(MODEL_DIR, 'vyon_model.pth'), map_location='cpu', weights_only=False)
model = IntentClassifier(len(vocab), 64, 128, len(labels))
model.load_state_dict(checkpoint['model_state_dict'])
model.eval()

# Signal ready
print("READY", flush=True)

# Process queries line by line
for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    if line == "QUIT":
        break
    
    try:
        tensor = text_to_tensor(line, vocab).unsqueeze(0)
        with torch.no_grad():
            out = model(tensor)
            probs = torch.softmax(out, dim=1)[0]
            pred = torch.argmax(out).item()
            confidence = probs[pred].item()
            
            # Get top 3 intents
            top3 = torch.topk(probs, min(3, len(labels)))
            alternatives = [
                {"intent": labels[top3.indices[i].item()], "confidence": round(top3.values[i].item(), 4)}
                for i in range(len(top3.indices))
            ]
        
        result = {
            "intent": labels[pred],
            "confidence": round(confidence, 4),
            "alternatives": alternatives
        }
        print(json.dumps(result), flush=True)
    except Exception as e:
        print(json.dumps({"intent": "fallback", "confidence": 0.0, "error": str(e)}), flush=True)// update 1768887027
// update 1770624051
// update 1770957001
// update 1771128056
