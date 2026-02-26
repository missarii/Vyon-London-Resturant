#!/usr/bin/env python3
"""
Vyon Restaurant AI Assistant - PyTorch .pth Model Training
Trains a BiLSTM text classifier for intent understanding.
"""
import sqlite3, json, re, os, sys, pickle
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import numpy as np

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'database.sqlite')
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'vyon_model.pth')
VOCAB_PATH = os.path.join(os.path.dirname(__file__), 'vocab.pkl')
EMBED_DIM = 64
HIDDEN_DIM = 128
MAX_LEN = 30

def build_vocab(texts):
    word_counts = {}
    for text in texts:
        for w in re.sub(r'[^a-z0-9\s]', '', text.lower()).split():
            word_counts[w] = word_counts.get(w, 0) + 1
    vocab = {'<PAD>':0,'<UNK>':1,'<BOS>':2,'<EOS>':3}
    for word, count in sorted(word_counts.items(), key=lambda x: -x[1]):
        vocab[word] = len(vocab)
    return vocab

def text_to_tensor(text, vocab, max_len=MAX_LEN):
    words = re.sub(r'[^a-z0-9\s]', '', text.lower()).split()[:max_len]
    indices = [vocab.get(w, vocab['<UNK>']) for w in words]
    indices = indices + [vocab['<PAD>']] * (max_len - len(indices))
    return torch.tensor(indices, dtype=torch.long)

def generate_training_data():
    """Generate training samples for all 15 intents."""
    samples = []
    labels = ['greeting','thanks','menu','price','category','dietary','hours',
              'delivery','order','contact','location','payment','promotions',
              'dish_lookup','fallback']
    label_to_idx = {l:i for i,l in enumerate(labels)}

    # GREETING
    for g in ['hello','hi','hey','good morning','good afternoon','good evening',
              'yo','sup','howdy','hi there','hello there','hey there','whats up',
              'how are you','hey how are you','hello how are you']:
        samples.append((g,'greeting'))

    # THANKS
    for t in ['thank you','thanks','thx','thank you so much','thanks a lot',
              'appreciate it','much appreciated','thanks for your help']:
        samples.append((t,'thanks'))

    # MENU
    for m in ['what dishes do you have','show me the menu','what food do you serve',
              'what do you have','menu please','list all dishes','what can i order',
              'show menu','full menu','whats on the menu','what do you offer',
              'what do you sell','what do you cook','whats good here',
              'what should i eat','what should i order','recommend something',
              'what do you recommend','suggest a dish','popular dishes',
              'best sellers','most popular','trending dishes','favorites',
              'top dishes','whats popular','whats trending','hot dishes',
              'what ever question am asking it give same answers']:
        samples.append((m,'menu'))

    # PRICE
    for p in ['how much does it cost','what are the prices','show me prices',
              'which is costly','which is expensive','cheapest dish',
              'most expensive dish','what is the price of','how much is','pricing',
              'price range','affordable dishes','budget friendly','cheap dishes',
              'expensive dishes','whats the cost','how much money','what is cheap',
              'what is the cheapest','what is the most expensive','priciest item',
              'lowest price','highest price','costly items','which is cheap',
              'which is affordable','under budget','lkr prices','rupees price',
              'costly food','which is costly food','which is costly?']:
        samples.append((p,'price'))

    # CATEGORY
    for c in ['italian dishes','sri lankan food','seafood options',
              'what salads do you have','desserts menu','show italian',
              'show sri lankan','seafood what do you have','what seafood is there',
              'sea foods what are here','seafood dishes','italian food',
              'sri lankan dishes','salad options','dessert options',
              'what italian dishes','what sri lankan dishes','what seafood dishes',
              'what desserts','what salads','i want italian','i want seafood',
              'i want sri lankan','i want dessert','i want salad',
              'show me italian dishes','show me seafood','show me desserts',
              'show me salads','show me sri lankan','categories','what categories',
              'types of food','sea foods','seafood']:
        samples.append((c,'category'))

    # DIETARY
    for d in ['vegetarian options','vegan food','gluten free options',
              'what is vegetarian','spicy dishes','healthy options',
              'dietary preferences','any vegetarian dishes','do you have vegetarian',
              'do you have vegan','do you have gluten free','i am vegetarian',
              'i am vegan','allergies','allergen info','halal food',
              'whats spicy','which dishes are spicy','which are vegetarian',
              'which are gluten free']:
        samples.append((d,'dietary'))

    # HOURS
    for h in ['what are your hours','opening hours','closing time','are you open',
              'what time do you open','what time do you close','when do you open',
              'when do you close','operating hours','restaurant hours',
              'opening time','closing time today','are you open now',
              'are you open today','are you open on weekends','weekend hours',
              'daily hours','what time','returant opening time',
              'restaurant opening time','when are you open','timings',
              'business hours','which is returant opening time']:
        samples.append((h,'hours'))

    # DELIVERY
    for d in ['delivery information','delivery time','how long does delivery take',
              'delivery fee','delivery charge','free delivery','do you deliver',
              'delivery areas','colombo delivery','do you deliver to',
              'shipping','how long to arrive','arrival time','waiting time',
              'how many minutes','delivery zones','minimum order',
              'minimum for delivery','is delivery free','how much is delivery',
              'delivery cost']:
        samples.append((d,'delivery'))

    # ORDER
    for o in ['track my order','order status','where is my order','check my order',
              'my order','order id','order tracking','status of my order',
              'pending order','order history','my orders','previous orders',
              'order confirmation','receipt','rider location','out for delivery',
              'preparing order']:
        samples.append((o,'order'))

    # CONTACT
    for c in ['contact information','phone number','email address','how to contact',
              'customer support','call you','whatsapp number','reach you',
              'talk to someone','speak to staff','help desk','hotline','support',
              'contact number']:
        samples.append((c,'contact'))

    # LOCATION
    for l in ['where are you located','your address','restaurant location',
              'where is the restaurant','find you','location','address',
              'near me','oxford street','gardenia restaurant','alhambra restaurant']:
        samples.append((l,'location'))

    # PAYMENT
    for p in ['payment methods','how to pay','what cards do you accept',
              'visa','mastercard','amex','cash on delivery','secure payment',
              'refund policy','cancel order','payment options','credit card',
              'debit card']:
        samples.append((p,'payment'))

    # PROMOTIONS
    for p in ['any offers','discounts','coupon code','special deals',
              'promotions','sale','combo offers','any deals','discount',
              'special offer']:
        samples.append((p,'promotions'))

    # DISH LOOKUP
    for d in ['tell me about pasta','tell me about biryani','tell me about paella',
              'tell me about tiramisu','tell me about lava cake','tell me about salmon',
              'tell me about pizza','tell me about curry','what is biryani',
              'what is paella','what is tiramisu','what is lava cake',
              'what is caprese','what is bruschetta','what is boscaiola',
              'what is thiyal','pasta details','biryani details','paella details',
              'salmon details','pizza details','tiramisu details','lava cake details',
              'more about pasta','more about biryani','more about paella',
              'more about tiramisu','more about lava cake','more about salmon',
              'more about pizza','more about curry','describe pasta',
              'describe biryani','describe paella','describe tiramisu',
              'describe lava cake','describe salmon','describe pizza',
              'describe curry','describe caprese','describe bruschetta',
              'describe boscaiola','describe thiyal','describe prawn curry',
              'describe coconut rice','describe margherita',
              'describe chicken biryani','describe seafood paella',
              'describe grilled salmon','describe chocolate lava cake',
              'describe classic caprese','describe wood fired margherita',
              'describe fish ambul thiyal','describe bruschetta trio',
              'describe pasta alla boscaiola','describe coconut rice curry',
              'how much is pasta','how much is biryani','how much is paella',
              'how much is pizza','how much is salad','what about biryani',
              'what about pasta','what about paella','i want biryani',
              'i want pasta','i want pizza','do you have biryani',
              'do you have pasta','do you have pizza','biryani','pasta',
              'paella','pizza','tiramisu','salad','curry','salmon','prawn',
              'cake','lava cake','caprese','margherita','bruschetta','thiyal',
              'coconut rice','prawn curry','chicken biryani','seafood paella',
              'grilled salmon','chicken','fish','rice','chocolate',
              'chocolate lava cake','classic caprese','grilled salmon',
              'fish ambul thiyal','bruschetta trio','wood fired margherita',
              'pasta alla boscaiola']:
        samples.append((d,'dish_lookup'))

    # Load menu items from DB and add as dish_lookup
    try:
        conn = sqlite3.connect(DB_PATH)
        items = conn.execute('SELECT name FROM menu_items WHERE active=1').fetchall()
        conn.close()
        for (name,) in items:
            nl = name.lower()
            samples.append((nl, 'dish_lookup'))
            samples.append((f"tell me about {nl}", 'dish_lookup'))
            samples.append((f"what is {nl}", 'dish_lookup'))
            samples.append((f"i want {nl}", 'dish_lookup'))
            samples.append((f"do you have {nl}", 'dish_lookup'))
            samples.append((f"{nl} details", 'dish_lookup'))
    except Exception as e:
        print(f"Warning: DB load error: {e}")

    # Convert to indexed labels
    labeled = [(text, label_to_idx[label], label) for text, label in samples]
    return labeled, labels

class IntentClassifier(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim, num_classes, num_layers=2):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim, padding_idx=0)
        self.lstm = nn.LSTM(embed_dim, hidden_dim, num_layers, batch_first=True,
                           bidirectional=True, dropout=0.3 if num_layers > 1 else 0)
        self.dropout = nn.Dropout(0.3)
        self.fc = nn.Linear(hidden_dim * 2, hidden_dim)
        self.relu = nn.ReLU()
        self.out = nn.Linear(hidden_dim, num_classes)

    def forward(self, x):
        emb = self.embedding(x)
        lstm_out, (hidden, _) = self.lstm(emb)
        h_fwd = hidden[-2, :, :]
        h_bwd = hidden[-1, :, :]
        combined = torch.cat([h_fwd, h_bwd], dim=1)
        combined = self.dropout(combined)
        out = self.fc(combined)
        out = self.relu(out)
        out = self.dropout(out)
        return self.out(out)

class IntentDataset(Dataset):
    def __init__(self, samples, vocab):
        self.texts = [text_to_tensor(text, vocab) for text, _, _ in samples]
        self.labels = [label_idx for _, label_idx, _ in samples]
    def __len__(self): return len(self.labels)
    def __getitem__(self, idx): return self.texts[idx], self.labels[idx]

def train():
    print("=" * 60)
    print("VYON AI - PyTorch .pth Model Training")
    print("=" * 60)

    samples, labels = generate_training_data()
    print(f"\nTraining samples: {len(samples)} across {len(labels)} intents")
    for i, label in enumerate(labels):
        cnt = sum(1 for _, _, l in samples if l == label)
        print(f"  {label:15s}: {cnt}")

    vocab = build_vocab([s[0] for s in samples])
    print(f"Vocabulary: {len(vocab)} words")

    with open(VOCAB_PATH, 'wb') as f:
        pickle.dump({'vocab': vocab, 'labels': labels}, f)

    dataset = IntentDataset(samples, vocab)
    loader = DataLoader(dataset, batch_size=16, shuffle=True)

    model = IntentClassifier(len(vocab), EMBED_DIM, HIDDEN_DIM, len(labels))
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001, weight_decay=1e-5)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, patience=5, factor=0.5)

    epochs = 200
    best_loss = float('inf')
    patience_cnt = 0

    print(f"\nModel: BiLSTM({EMBED_DIM}->{HIDDEN_DIM}) → {len(labels)} classes")
    print(f"Params: {sum(p.numel() for p in model.parameters())}")
    print("-" * 60)

    for epoch in range(epochs):
        model.train()
        total_loss = correct = total = 0
        for texts, lbls in loader:
            optimizer.zero_grad()
            outputs = model(texts)
            loss = criterion(outputs, lbls)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            total_loss += loss.item()
            _, pred = torch.max(outputs, 1)
            total += lbls.size(0)
            correct += (pred == lbls).sum().item()

        avg_loss = total_loss / len(loader)
        acc = 100 * correct / total
        scheduler.step(avg_loss)

        if (epoch + 1) % 10 == 0 or epoch == 0:
            lr = optimizer.param_groups[0]['lr']
            print(f"Epoch {epoch+1:3d} | Loss: {avg_loss:.4f} | Acc: {acc:.2f}% | LR: {lr:.6f}")

        if avg_loss < best_loss:
            best_loss = avg_loss
            patience_cnt = 0
            torch.save({
                'epoch': epoch,
                'model_state_dict': model.state_dict(),
                'optimizer_state_dict': optimizer.state_dict(),
                'loss': best_loss,
                'labels': labels,
            }, MODEL_PATH)
        else:
            patience_cnt += 1
            if patience_cnt >= 20:
                print(f"\nEarly stopping at epoch {epoch+1}")
                break

    print(f"\n✅ Training complete! Best loss: {best_loss:.6f}")
    print(f"Saved: {MODEL_PATH}")
    print(f"Saved: {VOCAB_PATH}")

    # Test
    print(f"\n{'='*60}")
    print("Testing sample queries:")
    print("-" * 60)
    model.eval()
    tests = ["hi", "which is costly?", "sea foods what are here?",
             "which is returant opening time?", "my ai assistant is not powerful",
             "thank you", "what dishes do you have", "vegetarian options",
             "tell me about biryani", "delivery time", "how much is pasta",
             "sri lankan dishes", "track my order", "contact number",
             "any offers", "i want pizza", "do you have salmon"]
    for q in tests:
        tensor = text_to_tensor(q, vocab).unsqueeze(0)
        with torch.no_grad():
            out = model(tensor)
            probs = torch.softmax(out, dim=1)[0]
            pred = torch.argmax(out, dim=1).item()
            conf = probs[pred].item()
            top2 = torch.topk(probs, 2)
            top2_lbls = [labels[i] for i in top2.indices.tolist()]
            top2_confs = [f"{v:.1%}" for v in top2.values.tolist()]
        print(f"  '{q}' → {labels[pred]} ({conf:.1%}) [{top2_lbls[1]} {top2_confs[1]}]")
    print(f"\n{'='*60}")
    print("✅ Model ready for deployment!")

if __name__ == '__main__':
    train()// update 1768451423
// update 1769493619
// update 1770003050
// update 1770192004
// update 1770869740
// update 1771212619
// update 1771305317
// update 1771388117
// update 1771407044
// update 1771737323
// update 1771914601
// update 1772082052
