import sys

file_path = r'c:\Users\mehme\OneDrive\Desktop\Nexus\client\app\(dashboard)\suppliers\[id]\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Update Detail Page top card
old_card_usd = '''              {Number(supplier.total_debt) > 0 && (
                <p className="text-lg font-mono font-bold text-destructive mt-1">
                  {supplier.total_debt_usd ? `$${Number(supplier.total_debt_usd).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '...'}
                </p>
              )}'''
new_card_usd = '''              {Number(supplier.total_debt) > 0 && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 bg-destructive/10 text-destructive font-black rounded border border-destructive/20">USD BORÇ</span>
                  <p className="text-xl font-mono font-bold text-destructive">
                    {supplier.total_debt_usd ? `$${Number(supplier.total_debt_usd).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '...'}
                  </p>
                </div>
              )}'''
content = content.replace(old_card_usd, new_card_usd)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Replacement successful")
