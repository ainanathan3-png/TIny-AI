import urllib.request
import torch
import torch.nn as nn
from torch.nn import functional as F

# 1. Download training data (Tiny Shakespeare)
print("Downloading training text...")
url = "https://githubusercontent.com"
urllib.request.urlretrieve(url, "input.txt")

with open('input.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# 2. Turn characters into numbers
chars = sorted(list(set(text)))
vocab_size = len(chars)
stoi = { ch:i for i,ch in enumerate(chars) }
itos = { i:ch for i,ch in enumerate(chars) }
encode = lambda s: [stoi[c] for c in s]
decode = lambda l: ''.join([itos[i] for i in l])
data = torch.tensor(encode(text), dtype=torch.long)

# 3. Build the Tiny AI Brain
class TinyAI(nn.Module):
    def __init__(self):
        super().__init__()
        self.token_embedding = nn.Embedding(vocab_size, 64)
        self.head = nn.Linear(64, vocab_size)

    def forward(self, idx, targets=None):
        logits = self.head(self.token_embedding(idx))
        loss = None if targets is None else F.cross_entropy(logits.view(-1, vocab_size), targets.view(-1))
        return logits, loss

    def generate(self, idx, max_new_tokens):
        for _ in range(max_new_tokens):
            logits, _ = self(idx)
            probs = F.softmax(logits[:, -1, :], dim=-1)
            idx_next = torch.multinomial(probs, num_samples=1)
            idx = torch.cat((idx, idx_next), dim=1)
        return idx

model = TinyAI()
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-2)

# 4. Test before training
print("\n--- BEFORE TRAINING (Pure Gibberish) ---")
start_char = torch.zeros((1, 1), dtype=torch.long)
print(decode(model.generate(start_char, 100)[0].tolist()))

# 5. Train the AI
print("\nTraining AI (takes ~5 seconds)...")
for step in range(3000):
    ix = torch.randint(len(data) - 32, (32,))
    x = torch.stack([data[i:i+32] for i in ix])
    y = torch.stack([data[i+1:i+33] for i in ix])
    logits, loss = model(x, y)
    optimizer.zero_grad(set_to_none=True)
    loss.backward()
    optimizer.step()

# 6. Test after training
print("\n--- AFTER TRAINING (Learned Words & Style) ---")
print(decode(model.generate(start_char, 250)[0].tolist()))

