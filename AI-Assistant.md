# Vyon London — AI Assistant Architecture

## Overview

The Vyon London AI assistant is a hybrid local-AI system that combines a **PyTorch neural network** for intent classification with the existing **Node.js/SQLite backend**. This removes the brittleness of pure regex matching while keeping everything running offline on the local machine.

---

## System Architecture

```
┌───────────── Frontend (Browser) ─────────────┐
│  Chat UI → fetch('/api/assistant/query')     │
└──────────────────┬──────────────────────────┘
                   │ HTTP GET
┌──────────────────▼──────────────────────────┐
│  Node.js Express Router                     │
│  subservers/assistant.js                    │
│  • Spawns Python subprocess                 │
│  • Sends query → stdin                      │
│  • Receives JSON intent → stdout            │
│  • Falls back to keyword routing            │
│  • Queries SQLite database                  │
│  • Returns HTML response                    │
└──────────────────┬──────────────────────────┘
                   │ stdin/stdout pipe
┌──────────────────▼──────────────────────────┐
│  Python 3 Inference Server                   │
│  python_model/inference_server.py            │
│  • Loads vyon_model.pth (BiLSTM)            │
│  • Loads vocab.pkl (263 words)              │
│  • Tokenizes input → tensor                  │
│  • Runs forward pass → softmax probabilities│
│  • Outputs JSON: {intent, confidence}       │
└──────────────────────────────────────────────┘
```

---

## File Structure

```
Vyon London Resturant/
├── subservers/
│   └── assistant.js                 # Express route + Python bridge + response handlers
├── python_model/
│   ├── train.py                     # PyTorch training script
│   ├── inference_server.py          # Persistent Python subprocess for inference
│   ├── vyon_model.pth               # Trained BiLSTM weights
│   └── vocab.pkl                    # Vocabulary mapping (word → index)
├── Frontend/
│   ├── index.html                   # Home page with chat FAB button
│   ├── fullmenu.html                # Full menu page with chat FAB button
│   └── ...                          # Other pages
├── server.js                        # Main Express entry point
└── database.sqlite                  # SQLite database with menu items, orders, users
```

---

## Technologies Used

### Backend
- **Node.js + Express.js** — Web server and API routing
- **better-sqlite3** — Direct SQLite database access for menu queries
- **child_process.spawn** — Spawns the Python inference server as a persistent subprocess

### AI / Machine Learning
- **PyTorch 2.8.0** — Neural network framework for training and inference
- **BiLSTM (Bidirectional LSTM)** — Model architecture:
  - 64-dimensional word embeddings
  - 128 hidden units per LSTM direction
  - 2-layer bidirectional LSTM with dropout
  - 15 output classes (one per intent)
  - Total parameters: ~65K
- **Python venv: actress311** — Isolated environment for PyTorch dependencies (torch, numpy)

### Frontend
- **HTML5 + Tailwind CSS + GSAP** — UI/UX
- **Vanilla JavaScript** — Chat UI widget, `fetch()` API calls to `/api/assistant/query`

---

## Training Phase

### Training Script: `python_model/train.py`

The model is trained on a **synthetic dataset** of ~400+ example phrases across 15 intents:

| # | Intent | Examples |
|---|--------|----------|
| 1 | `greeting` | "hi", "hello", "good morning", "whats up" |
| 2 | `thanks` | "thank you", "thanks", "thx", "appreciate it" |
| 3 | `menu` | "what dishes do you have", "show me the menu", "recommend something" |
| 4 | `price` | "which is costly", "how much is pasta", "cheapest dish" |
| 5 | `category` | "sea foods what are here", "italian dishes", "seafood options" |
| 6 | `dietary` | "vegetarian options", "gluten free", "spicy dishes" |
| 7 | `hours` | "opening time", "returant opening time", "are you open now" |
| 8 | `delivery` | "delivery time", "how long to arrive", "free delivery" |
| 9 | `order` | "track my order", "order status", "where is my order" |
| 10 | `contact` | "phone number", "contact number", "call you" |
| 11 | `location` | "where are you located", "oxford street", "gardenia restaurant" |
| 12 | `payment` | "visa", "mastercard", "cash on delivery", "payment methods" |
| 13 | `promotions` | "any offers", "discounts", "special deals", "coupon" |
| 14 | `dish_lookup` | "tell me about biryani", "describe pasta", "i want pizza" |
| 15 | `fallback` | Unrecognized queries |

Additionally, **all 12 menu items** from the SQLite database are loaded and added as `dish_lookup` samples with variations like:
- `chicken biryani`
- `tell me about chicken biryani`
- `what is chicken biryani`
- `i want chicken biryani`
- `chicken biryani details`

### Training Process

```python
# Model: BiLSTM with 64-dim embeddings, 128 hidden dims
model = IntentClassifier(vocab_size=263, embed_dim=64, hidden_dim=128, num_classes=15)

# Optimizer: Adam with weight decay
optimizer = Adam(model.parameters(), lr=0.001, weight_decay=1e-5)

# Loss: CrossEntropyLoss
criterion = CrossEntropyLoss()

# Scheduler: ReduceLROnPlateau (patience=5, factor=0.5)
scheduler = ReduceLROnPlateau(optimizer)

# Training:
batch_size = 16
max_epochs = 200
early_stopping_patience = 20
```

### Training Results

- **Epochs to convergence:** ~22 (early stopping)
- **Best training loss:** 0.0416
- **Final training accuracy:** ~100% on the synthetic dataset

### Test Results on Held-Out Queries

| Query | Predicted Intent | Confidence |
|-------|-----------------|------------|
| "hi" | `greeting` | 99.0% |
| "which is costly?" | `price` | 100.0% |
| "sea foods what are here?" | `category` | 100.0% |
| "which is returant opening time?" | `hours` | 100.0% |
| "my ai assistant is not powerful" | `location` → **fallback to `menu`** (sanity check) |
| "thank you" | `thanks` | 94.2% |
| "what dishes do you have" | `menu` | 100.0% |
| "tell me about biryani" | `dish_lookup` | 100.0% |
| "delivery time" | `delivery` | 99.9% |
| "i want pizza" | `dish_lookup` | 99.7% |
| "chicken biryani" | `dish_lookup` | 100.0% |

---

## Inference Phase

### Inference Server: `python_model/inference_server.py`

Runs as a **long-lived Python subprocess** spawned by Node.js.

**Protocol:**
- Node.js writes a query string to Python's `stdin`
- Python writes a JSON response to `stdout`
- First line from Python is always `READY` (signals model loaded)
- Subsequent lines are JSON: `{"intent": "price", "confidence": 1.0, "alternatives": [...]}`

### Node.js Bridge: `subservers/assistant.js`

```
queryPyTorch(message):
    1. Write message + '\n' to pythonProcess.stdin
    2. Await JSON response from pythonProcess.stdout
    3. Return { intent, confidence }
    (5s timeout → returns { intent: 'none', confidence: 0 })
```

### Sanity-Check Fallback Layer

Because the model outputs probabilities, not certainties, `assistant.js` runs a **keyword sanity check**:

```javascript
const passesSanity = intentSanityCheck(intent, lower);
if (intent === 'none' || !passesSanity || confidence < 0.5) {
    const kwIntent = keywordRoute(lower);
    if (kwIntent) effectiveIntent = kwIntent;
    else effectiveIntent = 'fallback';
}
```

`intentSanityCheck()` verifies that the predicted intent has at least one keyword present in the user's query. For example, if the model predicts `location` for `"my ai assistant is not powerful"` (which contains no location keywords), the fallback falls through to `keywordRoute()` and returns `menu` instead.

---

## Response Generation

Once the effective intent is determined, `assistant.js` routes to one of 15 handler functions that query the SQLite database and format HTML responses:

| Handler | Database Query | Response |
|---------|---------------|----------|
| `handleMenu()` | `SELECT * FROM menu_items ORDER BY popular DESC` | Full menu list with prices, ratings, tags |
| `handlePrice()` | `SELECT * FROM menu_items` sorted by price | cheapest/priciest items + price ranges |
| `handleCategory()` | `SELECT * WHERE category = ?` | Category-specific dishes |
| `handleDietary()` | `SELECT * WHERE dietary LIKE ?` | Vegetarian/gluten-free/spicy filters |
| `handleDishLookup()` | `findDishByName()` fuzzy match | Single dish detail with description |
| `handleHours()` | Hardcoded | 10:00 AM — 10:00 PM daily |
| `handleDelivery()` | Hardcoded | 45 min, LKR 300 fee, free over LKR 3,000 |
| `handleOrder()` | N/A | Links to tracking page |
| `handleContact()` | Hardcoded | Phone, email, WhatsApp |
| `handleLocation()` | Hardcoded | Address, restaurant names |
| `handlePayment()` | Hardcoded | Visa, Mastercard, Amex, Cash |
| `handlePromotions()` | `SELECT popular items` | Popular dishes + free delivery promo |

---

## Model Persistence

- **`python_model/vyon_model.pth`** — PyTorch checkpoint containing:
  - `model_state_dict` — LSTM weights
  - `optimizer_state_dict` — Optimizer state (for fine-tuning)
  - `epoch`, `loss` — Training metadata
  - `labels` — Intent label list
- **`python_model/vocab.pkl`** — Pickled dict with:
  - `vocab` — Word → index mapping (263 entries)
  - `labels` — Label name list (15 entries)

---

## How to Retrain the Model

```bash
# Activate Python environment
source /home/missari/.pyenv/versions/actress311/bin/activate

# Run training script
cd /home/missari/Desktop/Vyon London Resturant
python3 python_model/train.py

# Output:
# - python_model/vyon_model.pth  (new weights)
# - python_model/vocab.pkl       (updated vocabulary)

# Restart Node server to load new model
pkill -f "node server.js"
node server.js
```

---

## Summary

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Web Framework | Node.js + Express | Serve frontend + API routes |
| Database | SQLite (`better-sqlite3`) | Menu, orders, users |
| AI Model | PyTorch BiLSTM | Intent classification |
| Training | Synthetic + DB-backed phrases | 400+ samples across 15 intents |
| Inference | Python subprocess (spawn) | Real-time intent prediction |
| Fallback | Keyword regex routing | Handles edge cases / model failures |
| Frontend | HTML + Tailwind + fetch() | Chat interface |

The system is **fully local** — no external API calls, no cloud services, no Ollama. Everything runs on the user's machine.