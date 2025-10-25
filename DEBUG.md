# 🚨 DEBUG URGENTE - Custa Tempo

## ⚡ TESTE IMEDIATO:

### 1. **Carregue a Extensão Atualizada**
```bash
# Na pasta da extensão:
npm run build
```

### 2. **No Chrome - Recarregue a Extensão**
- Vá em: `chrome://extensions/`
- Encontre "Custa Tempo"
- Clique no ícone de **recarregar** 🔄
- ❗ **IMPORTANTE**: Feche todas as abas da Amazon abertas

### 3. **Teste com Script de Debug**
- Abra uma **NOVA aba** da Amazon: https://www.amazon.es/Cecotec-Ventilador-Industrial-EnergySilence/dp/B092JFSFMQ
- **Abra o Console** (F12 → Console)
- Deve aparecer IMEDIATAMENTE:

```
🕐 CUSTA TEMPO: Content script carregado!
🕐 URL atual: https://amazon.es/...
🕐 ===== INICIANDO TESTES CUSTA TEMPO =====
```

### 4. **Se NÃO aparecer nada no console:**

**A. Verificar se a extensão está carregada:**
- `chrome://extensions/` → Custa Tempo deve ter um ID
- Verificar se não há erros em vermelho

**B. Verificar permissões:**
- A extensão tem permissão para "Ler e alterar dados em amazon.es"?

**C. Teste em site diferente:**
- Teste em: https://www.amazon.com.br (domínio brasileiro)

### 5. **Se o script carregar mas não inserir na página:**
- Deve aparecer uma **DIV LARANJA GIGANTE** no topo da página
- Se não aparecer, olhe os logs no console para ver onde está falhando

### 6. **Logs Esperados:**
```
🕐 CUSTA TEMPO: Content script carregado!
🕐 ===== INICIANDO TESTES CUSTA TEMPO =====
🕐 Chrome disponível? true
🕐 É página de produto? true  
🕐 Div de teste inserida no topo da página!
🕐 .a-price: X elementos
🕐 ===== FIM DOS TESTES =====
```

## 🔍 **POSSÍVEIS PROBLEMAS:**

### Se não vê NENHUM log:
1. **Content script não está carregando**
   - Recarregar extensão
   - Verificar se arquivos estão na pasta `dist/`
   - Verificar manifest.json

### Se vê logs mas não vê a div laranja:
2. **Problema de inserção no DOM**
   - Amazon está bloqueando
   - CSP (Content Security Policy) issues

### Se funcionou uma vez e parou:
3. **Cache do Chrome**
   - Fechar todas abas Amazon
   - Recarregar extensão
   - Abrir nova aba

## 📞 **ME REPORTE:**
Copie e cole EXATAMENTE o que aparece no console quando você:
1. Abre https://www.amazon.es/Cecotec-Ventilador-Industrial-EnergySilence/dp/B092JFSFMQ
2. Abre F12 → Console
3. Qualquer mensagem que começe com 🕐
