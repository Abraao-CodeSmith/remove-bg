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