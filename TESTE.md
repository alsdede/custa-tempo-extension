# 🕐 Custa Tempo - Guia de Teste

## ✅ Correções Implementadas:

### 1. **Persistência de Dados**
- ✅ Salário líquido agora é salvo automaticamente
- ✅ Dias trabalhados salvos automaticamente  
- ✅ Horas por dia salvas automaticamente
- ✅ Ganho por hora calculado e salvo automaticamente
- ✅ Dados carregados automaticamente ao abrir a extensão

### 2. **Widget da Amazon Melhorado**
- ✅ Logs detalhados para debug (prefixo 🕐)
- ✅ Múltiplos seletores de preço para melhor detecção
- ✅ Retry automático caso não encontre preço/local
- ✅ Permissões atualizadas no manifest
- ✅ Observer melhorado para SPAs
- ✅ Detecção de páginas de produto aprimorada

## 🧪 Como Testar:

### Teste 1: Persistência de Dados
1. Abra a extensão (clique no ícone)
2. Vá na aba "Ganho por hora"
3. Preencha:
   - Entrada líquida: 3000
   - Dias trabalhados: 22  
   - Horas por dia: 8
4. **Feche completamente** a extensão
5. **Abra novamente** - os dados devem estar salvos!

### Teste 2: Widget na Amazon
1. Configure seu ganho por hora na extensão (teste acima)
2. Vá para uma página de produto da Amazon:
   - https://www.amazon.com.br/dp/B08N5WRWNW
   - https://www.amazon.es/Cecotec-Ventilador-Industrial-EnergySilence/dp/B092JFSFMQ
3. **Abra as Ferramentas do Desenvolvedor** (F12)
4. Vá na aba **Console**
5. Procure por logs que começam com "🕐"
6. Deve aparecer um widget laranja abaixo do preço

### Teste 3: Debug do Widget
Se o widget não aparecer, no Console procure por:
- `🕐 Custa Tempo: Content script iniciado`
- `🕐 É página de produto? true`
- `🕐 Preço válido encontrado: X.XX`
- `🕐 Widget inserido com sucesso!`

### Teste 4: Clique no Widget
1. Se o widget aparecer, clique nele
2. Abra a extensão
3. O preço do produto deve aparecer no campo "Quantia"

## 🐛 Problemas Comuns:

**Widget não aparece:**
- Verifique se configurou o ganho por hora
- Olhe o Console (F12) para logs de debug
- Teste em páginas diferentes da Amazon
- Aguarde até 10 segundos (retry automático)

**Dados não salvam:**
- Verifique se tem permissão de "storage" 
- Tente recarregar a extensão

**Preço não é detectado:**
- Amazon muda seletores frequentemente
- Logs mostrarão qual seletor funcionou
- Tente páginas de produto diferentes

## 📝 Logs de Debug:
Os logs no Console mostram exatamente o que está acontecendo:
- `🕐 Tentando extrair preço...`
- `🕐 Preço convertido: 42.90`
- `🕐 Procurando ponto de inserção...`
- `🕐 Widget inserido com sucesso!`
