# 🖼️ Remove BG - Remoção de Fundo de Imagem Local

Um utilitário Node.js para remover o fundo de imagens **100% local**, sem necessidade de API externa ou serviços na nuvem.

## ✨ Características

- 🚀 **Totalmente offline** - sem chamadas de API
- 🎨 **Algoritmo Flood Fill** - detecta o fundo a partir das bordas
- ⚙️ **Tolerância configurável** - ajuste a sensibilidade da remoção
- 🔍 **Suavização de bordas** - anti-aliasing para transições mais naturais
- 📦 **Leve e rápido** - usa a biblioteca Sharp para processamento eficiente

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/) (versão 12 ou superior)
- npm ou yarn

## 🔧 Instalação

1. Clone o repositório ou baixe o arquivo `removeBg.js`

2. Instale a dependência necessária:

```bash
npm install sharp
```
## 🚀 Uso
Sintaxe básica
```bash
node index.js minha-foto.jpg resultado.png 50
```
## 🎯 Como funciona

- Carregamento - A imagem é carregada e convertida para o formato RGBA
- Análise de fundo - O algoritmo calcula a cor média dos 4 cantos da imagem
- Flood Fill - A partir das bordas, pixels com cor próxima ao fundo são marcados
- Suavização - Bordas entre objeto e fundo recebem alpha interpolado
- Exportação - Imagem resultante com fundo transparente é salva

## Parâmetro de Tolerância

- Baixo (0-20) - Remove apenas cores muito próximas à cor do fundo
- Médio (20-40) - Bom para a maioria dos casos (padrão: 30)
- Alto (40-100) - Remove áreas mais variadas, útil para gradientes
