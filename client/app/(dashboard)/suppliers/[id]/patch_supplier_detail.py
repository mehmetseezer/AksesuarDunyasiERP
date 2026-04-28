import sys

file_path = r'c:\Users\mehme\OneDrive\Desktop\Nexus\client\app\(dashboard)\suppliers\[id]\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add currency state in SupplierPaymentModal
old_states = "  const [description, setDescription] = useState('');"
new_states = old_states + "\n  const [currency, setCurrency] = useState<'TL' | 'USD'>('TL');"
content = content.replace(old_states, new_states)

# Update handleSubmit in SupplierPaymentModal
old_payload = "await api.post(`/suppliers/${supplier.id}/pay`, {\n        amount: val,\n        description: description || undefined,\n      });"
new_payload = "await api.post(`/suppliers/${supplier.id}/pay`, {\n        amount: val,\n        currency: currency,\n        description: description || undefined,\n      });"
content = content.replace(old_payload, new_payload)

# Update UI for total debt (show both TL and USD)
old_debt_ui = '<span className="font-bold text-destructive">{<Money amount={maxAmount} />}</span>'
new_debt_ui = '<div className="flex flex-col items-end gap-0.5"><span className="font-bold text-destructive">{<Money amount={maxAmount} />}</span><span className="text-[10px] text-muted-foreground font-semibold">({<Money amount={supplier.total_debt_usd || 0} hideUsd={false} />})</span></div>'
content = content.replace(old_debt_ui, new_debt_ui)

# Update UI for currency selection
old_amount_label = '<Label>Ödenecek Tutar (₺) *</Label>'
new_amount_label = '''<div className="flex items-center justify-between">
              <Label>Ödenecek Tutar ({currency}) *</Label>
              <div className="flex rounded-lg border border-border overflow-hidden">
                <button 
                  onClick={() => setCurrency('TL')} 
                  className={`px-3 py-1 text-xs font-medium transition-colors ${currency === 'TL' ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-muted text-muted-foreground'}`}
                >TL</button>
                <button 
                  onClick={() => {
                    setCurrency('USD');
                    setAmount(String(supplier.total_debt_usd || 0));
                  }} 
                  className={`px-3 py-1 text-xs font-medium transition-colors ${currency === 'USD' ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-muted text-muted-foreground'}`}
                >USD</button>
              </div>
            </div>'''
content = content.replace(old_amount_label, new_amount_label)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Replacement successful")
